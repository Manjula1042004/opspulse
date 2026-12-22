const Incident = require('../models/Incident');

// Opens an incident unless one is already open for this monitor
async function openIncident(monitor, reason) {
  try {
    await Incident.updateOne(
      { monitor: monitor._id, isOpen: true },
      { $setOnInsert: { user: monitor.user, reason, status: 'OPEN' } },
      { upsert: true }
    );
  } catch (error) {
    if (error.code !== 11000) throw error; // another check opened it first
  }
}

// Closes the open incident, if there is one, and records why
async function resolveIncident(monitorId, note) {
  await Incident.updateOne(
    { monitor: monitorId, isOpen: true },
    { status: 'RESOLVED', isOpen: false, resolvedAt: new Date(), $push: { notes: { text: note } } }
  );
}

module.exports = { openIncident, resolveIncident };
