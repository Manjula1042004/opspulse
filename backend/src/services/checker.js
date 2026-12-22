const Check = require('../models/Check');
const Monitor = require('../models/Monitor');
const { ping } = require('./pinger');
const { openIncident, resolveIncident } = require('./incidentService');
const { notify } = require('./socket');

const FAILURE_LIMIT = 3; // one slow or failed request should not raise an alarm
const running = new Set();

// Saves a check result and decides whether the status or incident changes
async function recordResult(monitorId, outcome) {
  const monitor = await Monitor.findById(monitorId); // it may have changed during the check
  if (!monitor || monitor.isPaused) return null;

  await Check.create({ monitor: monitor._id, ...outcome });
  monitor.lastCheckedAt = new Date();
  monitor.lastResponseTime = outcome.responseTime;

  if (outcome.isUp) {
    monitor.failureCount = 0;
    monitor.status = 'UP';
    await resolveIncident(monitor._id, 'Recovered automatically');
  } else {
    monitor.failureCount += 1;
    if (monitor.failureCount >= FAILURE_LIMIT) {
      monitor.status = 'DOWN';
      await openIncident(monitor, outcome.error);
    }
  }

  await monitor.save();
  notify(monitor.user);
  return monitor;
}

async function checkMonitor(monitor) {
  const id = String(monitor._id);
  if (running.has(id)) return null; // never check the same monitor twice at once
  running.add(id);
  try {
    return await recordResult(id, await ping(monitor.url));
  } finally {
    running.delete(id);
  }
}

module.exports = { checkMonitor, recordResult, FAILURE_LIMIT };
