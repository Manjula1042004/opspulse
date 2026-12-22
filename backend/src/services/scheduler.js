const cron = require('node-cron');
const Monitor = require('../models/Monitor');
const { checkMonitor } = require('./checker');

const BATCH_SIZE = 10;

async function checkAll() {
  const monitors = await Monitor.find({ isPaused: false });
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

module.exports = { startScheduler };
