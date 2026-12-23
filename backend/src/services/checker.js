const Check = require('../models/Check');
const Monitor = require('../models/Monitor');
const { ping } = require('./pinger');
const { openIncident, resolveIncident } = require('./incidentService');
const { notify } = require('./socket');
const { sendAlert } = require('./alerts');

const FAILURE_LIMIT = 3; // one slow or failed request should not raise an alarm
const running = new Set();

// Saves a check result and decides whether the status or incident changes
async function recordResult(monitorId, outcome, checkedUrl) {
  const monitor = await Monitor.findById(monitorId); // it may have changed during the check
  if (!monitor || monitor.isPaused) return null;
  if (checkedUrl && monitor.url !== checkedUrl) return null; // result belongs to the old URL

  await Check.create({ monitor: monitor._id, ...outcome });
  monitor.lastCheckedAt = new Date();
  monitor.lastResponseTime = outcome.responseTime;

  let alert;
  if (outcome.isUp) {
    monitor.failureCount = 0;
    monitor.status = 'UP';
    if (await resolveIncident(monitor._id, 'Recovered automatically')) {
      alert = ['up', `${monitor.name} has recovered`];
    }
  } else {
    monitor.failureCount += 1;
    if (monitor.failureCount >= FAILURE_LIMIT) {
      monitor.status = 'DOWN';
      if (await openIncident(monitor, outcome.error)) {
        alert = ['down', `${monitor.name} is down: ${outcome.error}`];
      }
    }
  }

  await monitor.save();
  notify(monitor.user);
  if (alert) await sendAlert(monitor.user, ...alert);
  return monitor;
}

async function checkMonitor(monitor) {
  const id = String(monitor._id);
  if (running.has(id)) return null; // never check the same monitor twice at once
  running.add(id);
  try {
    const { url } = monitor;
    return await recordResult(id, await ping(url), url);
  } finally {
    running.delete(id);
  }
}

module.exports = { checkMonitor, recordResult, FAILURE_LIMIT };
