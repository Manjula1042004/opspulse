require('dotenv').config({ quiet: true });
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const mongoose = require('mongoose');
const google = require('../src/services/google');
// Replace the call to Google before the app loads it
google.verifyGoogleToken = async (credential) => {
  if (!credential?.startsWith('fake:')) throw new Error('bad token');
  const email = credential.slice(5);
  return { googleId: `g-${email}`, email, name: 'Google User' };
};
const app = require('../src/app');
const Check = require('../src/models/Check');
const Incident = require('../src/models/Incident');
const { recordResult } = require('../src/services/checker');
const { isDue } = require('../src/services/scheduler');
const { isSafeUrl } = require('../src/utils/urlSafety');

// Tests use their own database, so your real data is never touched
const testUri =
  process.env.TEST_MONGO_URI ||
  process.env.MONGO_URI?.replace(/\/([^/?]*)(\?|$)/, '/opspulse_test$2');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const down = { isUp: false, responseTime: 50, error: 'HTTP 500' };
const up = { isUp: true, responseTime: 40, statusCode: 200 };

describe('OpsPulse API', () => {
  let token;
  let otherToken;
  let monitorId;
  let slug;
  const as = (t) => ({ Authorization: `Bearer ${t}` });
  const user = { name: 'Tester', email: 'tester@example.com', password: 'testpass123' };

  before(async () => {
    process.env.JWT_SECRET ||= 'test-secret';
    await mongoose.connect(testUri);
    assert.ok(mongoose.connection.name.endsWith('_test'), 'Refusing to clear a non-test database');
    await mongoose.connection.dropDatabase();
    await Promise.all(Object.values(mongoose.models).map((m) => m.init())); // build indexes
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it('registers a user and rejects a duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send(user).expect(201);
    token = res.body.token;
    slug = res.body.statusSlug;
    assert.ok(token && slug);
    await request(app).post('/api/auth/register').send(user).expect(409);
  });

  it('validates registration and login', async () => {
    await request(app).post('/api/auth/register').send({ ...user, email: 'bad' }).expect(400);
    await request(app).post('/api/auth/login').send({ email: user.email, password: 'wrong' }).expect(401);
    await request(app).post('/api/auth/login').send(user).expect(200);
  });

  it('requires login for monitors', async () => {
    await request(app).get('/api/monitors').expect(401);
  });

  it('blocks private addresses', async () => {
    for (const url of ['http://localhost', 'http://127.0.0.1', 'http://192.168.1.1', 'http://[::1]', 'ftp://8.8.8.8']) {
      assert.strictEqual(await isSafeUrl(url), false, url);
    }
    await request(app).post('/api/monitors').set(as(token))
      .send({ name: 'Internal', url: 'http://127.0.0.1' }).expect(400);
  });

  it('creates a monitor', async () => {
    const res = await request(app).post('/api/monitors').set(as(token))
      .send({ name: 'Demo', url: 'http://8.8.8.8' }).expect(201);
    monitorId = res.body._id;

    // Wait for the automatic first check to finish, then reset the failure count
    for (let i = 0; i < 60; i += 1) {
      if (await Check.exists({ monitor: monitorId })) break;
      await sleep(250);
    }
    await sleep(500);
    await request(app).patch(`/api/monitors/${monitorId}`).set(as(token)).send({ isPaused: true }).expect(200);
    await request(app).patch(`/api/monitors/${monitorId}`).set(as(token)).send({ isPaused: false }).expect(200);
  });

  it('opens an incident only after three failures', async () => {
    await recordResult(monitorId, down);
    await recordResult(monitorId, down);
    assert.strictEqual(await Incident.countDocuments(), 0);
    const monitor = await recordResult(monitorId, down);
    assert.strictEqual(monitor.status, 'DOWN');
    await recordResult(monitorId, down);
    assert.strictEqual(await Incident.countDocuments(), 1);
  });

  it('acknowledges, adds a note, and resolves on recovery', async () => {
    const { body } = await request(app).get('/api/incidents').set(as(token)).expect(200);
    const id = body[0]._id;
    await request(app).patch(`/api/incidents/${id}`).set(as(token)).send({ status: 'ACKNOWLEDGED' }).expect(200);
    await request(app).post(`/api/incidents/${id}/notes`).set(as(token)).send({ text: 'Restarting' }).expect(201);
    await recordResult(monitorId, up);
    const incident = await Incident.findById(id);
    assert.strictEqual(incident.status, 'RESOLVED');
    assert.strictEqual(incident.notes.length, 2);
  });

  it('reports uptime', async () => {
    const res = await request(app).get(`/api/monitors/${monitorId}`).set(as(token)).expect(200);
    assert.ok(res.body.uptime > 0 && res.body.uptime < 100);
  });

  it('hides data from other users', async () => {
    const res = await request(app).post('/api/auth/register')
      .send({ ...user, email: 'other@example.com' }).expect(201);
    otherToken = res.body.token;
    await request(app).get(`/api/monitors/${monitorId}`).set(as(otherToken)).expect(404);
    await request(app).delete(`/api/monitors/${monitorId}`).set(as(otherToken)).expect(404);
  });

  it('shows a public status page without URLs', async () => {
    const res = await request(app).get(`/api/status/${slug}`).expect(200);
    assert.strictEqual(res.body.monitors[0].name, 'Demo');
    assert.strictEqual(res.body.monitors[0].url, undefined);
  });

  it('signs in with Google without taking over existing accounts', async () => {
    process.env.GOOGLE_CLIENT_ID = 'test-client';
    const post = (credential) => request(app).post('/api/auth/google').send({ credential });
    await post('nonsense').expect(401);
    await post('fake:new@example.com').expect(200);
    await post(`fake:${user.email}`).expect(409);
    await request(app).post('/api/auth/google/link').set(as(token))
      .send({ credential: `fake:${user.email}` }).expect(200);
    await post(`fake:${user.email}`).expect(200);
    await request(app).post('/api/auth/login')
      .send({ email: 'new@example.com', password: 'anything123' }).expect(401);
  });

  it('saves settings and rejects private webhook addresses', async () => {
    await request(app).patch('/api/auth/me').set(as(token))
      .send({ webhookUrl: 'https://127.0.0.1/hook' }).expect(400);
    const res = await request(app).patch('/api/auth/me').set(as(token)).send({ name: 'Renamed' }).expect(200);
    assert.strictEqual(res.body.name, 'Renamed');
    assert.strictEqual(res.body.password, undefined);
  });

  it('respects the check interval', async () => {
    const res = await request(app).patch(`/api/monitors/${monitorId}`).set(as(token))
      .send({ interval: 5 }).expect(200);
    assert.strictEqual(res.body.interval, 5);
    await request(app).patch(`/api/monitors/${monitorId}`).set(as(token)).send({ interval: 2 }).expect(400);
    assert.strictEqual(isDue({ interval: 5, lastCheckedAt: new Date(Date.now() - 60000) }), false);
    assert.strictEqual(isDue({ interval: 1, lastCheckedAt: new Date(Date.now() - 60000) }), true);
  });

  it('exports incidents as CSV', async () => {
    const res = await request(app).get('/api/incidents/export').set(as(token)).expect(200);
    assert.ok(res.text.startsWith('Monitor,Status'));
    assert.ok(res.text.includes('"Demo"'));
  });

  it('clears a down state when a monitor is paused and resumed', async () => {
    const url = `/api/monitors/${monitorId}`;
    for (let i = 0; i < 3; i += 1) await recordResult(monitorId, down);
    const before = await request(app).get(url).set(as(token)).expect(200);
    assert.strictEqual(before.body.monitor.status, 'DOWN');

    await request(app).patch(url).set(as(token)).send({ isPaused: true }).expect(200);
    const resumed = await request(app).patch(url).set(as(token)).send({ isPaused: false }).expect(200);
    assert.strictEqual(resumed.body.status, 'PENDING');
    assert.strictEqual(resumed.body.failureCount, 0);
  });

  it('deletes a monitor and its incidents', async () => {
    await request(app).delete(`/api/monitors/${monitorId}`).set(as(token)).expect(200);
    assert.strictEqual(await Incident.countDocuments(), 0);
  });
});