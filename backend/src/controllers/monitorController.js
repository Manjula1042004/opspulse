const Check = require('../models/Check');
const Incident = require('../models/Incident');
const Monitor = require('../models/Monitor');
const { checkMonitor } = require('../services/checker');
const { resolveIncident } = require('../services/incidentService');
const { notify } = require('../services/socket');
const { isSafeUrl } = require('../utils/urlSafety');

const URL_ERROR = 'Enter a public http or https URL';

// Finds a monitor only if it belongs to the logged-in user
const findOwn = (req) => Monitor.findOne({ _id: req.params.id, user: req.userId });
const notFound = (res) => res.status(404).json({ message: 'Monitor not found' });

async function list(req, res) {
  const monitors = await Monitor.find({ user: req.userId }).sort('-createdAt').lean();
  // The latest 30 results of each monitor draw the uptime bars
  const withHistory = await Promise.all(
    monitors.map(async (monitor) => {
      const history = await Check.find({ monitor: monitor._id })
        .sort('-createdAt')
        .limit(30)
        .select('isUp responseTime createdAt');
      return { ...monitor, history: history.reverse() };
    })
  );
  res.json(withHistory);
}

async function create(req, res) {
  const { name, url, interval } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || typeof url !== 'string') {
    return res.status(400).json({ message: 'Name and URL are required' });
  }
  if (!(await isSafeUrl(url.trim()))) return res.status(400).json({ message: URL_ERROR });

  const monitor = await Monitor.create({ user: req.userId, name, url, interval });
  checkMonitor(monitor).catch((error) => console.error(error.message)); // first check right away
  res.status(201).json(monitor);
}

const percent = (up, total) => (total ? Number(((up / total) * 100).toFixed(2)) : null);

// One monitor with its recent results and uptime
async function details(req, res) {
  const monitor = await findOwn(req);
  if (!monitor) return notFound(res);

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const filter = { monitor: monitor._id, createdAt: { $gte: since } };
  const week = { monitor: monitor._id, createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } };
  const [total, up, recent, incidents, weekTotal, weekUp] = await Promise.all([
    Check.countDocuments(filter),
    Check.countDocuments({ ...filter, isUp: true }),
    Check.find(filter).sort('-createdAt').limit(60),
    Incident.find({ monitor: monitor._id }).sort('-createdAt').limit(10),
    Check.countDocuments(week),
    Check.countDocuments({ ...week, isUp: true }),
  ]);

  res.json({
    monitor,
    uptime: percent(up, total),
    uptime7d: percent(weekUp, weekTotal),
    checks: recent.reverse(),
    incidents,
  });
}

async function update(req, res) {
  const monitor = await findOwn(req);
  if (!monitor) return notFound(res);

  const { name, url, isPaused, interval } = req.body || {};
  if (interval !== undefined) monitor.interval = interval;
  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ message: 'Name cannot be empty' });
    }
    monitor.name = name;
  }

  let resetReason;
  if (url !== undefined && url !== monitor.url) {
    if (typeof url !== 'string' || !(await isSafeUrl(url.trim()))) {
      return res.status(400).json({ message: URL_ERROR });
    }
    monitor.url = url;
    resetReason = 'Closed because the URL was changed';
  }
  if (typeof isPaused === 'boolean' && isPaused !== monitor.isPaused) {
    monitor.isPaused = isPaused;
    resetReason = isPaused ? 'Closed because monitoring was paused' : resetReason;
  }
  if (resetReason) {
    monitor.status = 'PENDING';
    monitor.failureCount = 0;
  }

  await monitor.save();
  if (resetReason) await resolveIncident(monitor._id, resetReason);
  notify(req.userId);
  res.json(monitor);
}

async function checkNow(req, res) {
  const monitor = await findOwn(req);
  if (!monitor) return notFound(res);
  if (monitor.isPaused) return res.status(400).json({ message: 'Resume the monitor first' });
  res.json((await checkMonitor(monitor)) || monitor);
}

async function remove(req, res) {
  const monitor = await findOwn(req);
  if (!monitor) return notFound(res);
  await Promise.all([
    monitor.deleteOne(),
    Check.deleteMany({ monitor: monitor._id }),
    Incident.deleteMany({ monitor: monitor._id }),
  ]);
  notify(req.userId);
  res.json({ message: 'Monitor deleted' });
}

module.exports = { list, create, details, update, checkNow, remove };
