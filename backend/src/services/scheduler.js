const cron = require('node-cron');
const Monitor = require('../models/Monitor');
const { checkMonitor, FAILURE_LIMIT } = require('./checker');

const BATCH_SIZE = 10;

// A monitor is due when its interval has passed (30s allowance for timing drift)
const isDue = (monitor) => {
  const confirming = monitor.failureCount > 0 && monitor.failureCount < FAILURE_LIMIT;
  const minutes = confirming ? 1 : monitor.interval;
  return !monitor.lastCheckedAt || Date.now() - monitor.lastCheckedAt >= minutes * 60000 - 30000;
};

async function checkAll() {
  const active = await Monitor.find({ isPaused: false });
  const monitors = active.filter(isDue);
  for (let i = 0; i < monitors.length; i += BATCH_SIZE) {
    const results = await Promise.allSettled(monitors.slice(i, i + BATCH_SIZE).map(checkMonitor));
    results
      .filter((r) => r.status === 'rejected')
      .forEach((r) => console.error('Check failed:', r.reason.message));
  }
}

// Runs at the start of every minute
function startScheduler() {
  cron.schedule('* * * * *', () => {
    checkAll().catch((error) => console.error('Scheduler error:', error.message));
  });
}

module.exports = { startScheduler, isDue };
