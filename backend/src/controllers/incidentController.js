const Incident = require('../models/Incident');
const Monitor = require('../models/Monitor');
const { notify } = require('../services/socket');

const findOwn = (req) => Incident.findOne({ _id: req.params.id, user: req.userId });
const notFound = (res) => res.status(404).json({ message: 'Incident not found' });

async function list(req, res) {
  const incidents = await Incident.find({ user: req.userId })
    .populate('monitor', 'name url')
    .sort('-createdAt')
    .limit(100);
  res.json(incidents);
}

// Quotes a value and stops spreadsheet programs from running it as a formula
const csvCell = (value = '') => {
  const text = String(value);
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};

async function exportCsv(req, res) {
  const incidents = await Incident.find({ user: req.userId }).populate('monitor', 'name').sort('-createdAt');
  const rows = incidents.map((i) =>
    [i.monitor?.name, i.status, i.reason, i.createdAt.toISOString(), i.resolvedAt?.toISOString(),
      i.notes.map((n) => n.text).join(' | ')].map(csvCell).join(',')
  );
  res.type('text/csv').attachment('incidents.csv')
    .send(['Monitor,Status,Reason,Started,Resolved,Notes', ...rows].join('\n'));
}

// Workflow: OPEN -> ACKNOWLEDGED -> RESOLVED
async function updateStatus(req, res) {
  const incident = await findOwn(req);
  if (!incident) return notFound(res);

  const { status } = req.body || {};
  if (!['ACKNOWLEDGED', 'RESOLVED'].includes(status)) {
    return res.status(400).json({ message: 'Status must be ACKNOWLEDGED or RESOLVED' });
  }
  if (incident.status === 'RESOLVED' || incident.status === status) {
    return res.status(400).json({ message: `Incident is already ${incident.status.toLowerCase()}` });
  }

  incident.status = status;
  if (status === 'RESOLVED') {
    incident.isOpen = false;
    incident.resolvedAt = new Date();
    // Count failures again from zero; a new incident opens if the site is still down
    await Monitor.updateOne({ _id: incident.monitor }, { failureCount: 0 });
  }
  await incident.save();
  notify(req.userId);
  res.json(incident);
}

async function addNote(req, res) {
  const incident = await findOwn(req);
  if (!incident) return notFound(res);

  const { text } = req.body || {};
  if (typeof text !== 'string' || !text.trim() || text.trim().length > 500) {
    return res.status(400).json({ message: 'Note must be 1 to 500 characters' });
  }
  incident.notes.push({ text });
  await incident.save();
  notify(req.userId);
  res.status(201).json(incident);
}

module.exports = { list, exportCsv, updateStatus, addNote };
