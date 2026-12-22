const Monitor = require('../models/Monitor');
const User = require('../models/User');

// Public page: shows names and states only, never URLs or notes
async function publicStatus(req, res) {
  const user = await User.findOne({ statusSlug: req.params.slug });
  if (!user) return res.status(404).json({ message: 'Status page not found' });

  const monitors = await Monitor.find({ user: user._id, isPaused: false })
    .select('name status lastCheckedAt -_id')
    .sort('name');
  res.json({ owner: user.name, monitors });
}

module.exports = { publicStatus };
