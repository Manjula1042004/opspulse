const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// A token proves who the user is on later requests
const createToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '1d' });

const session = (user) => ({
  token: createToken(user._id),
  name: user.name,
  statusSlug: user.statusSlug,
});

async function register(req, res) {
  const { name, email, password } = req.body || {};

  if (![name, email, password].every((v) => typeof v === 'string' && v.trim())) {
    return res.status(400).json({ message: 'Name, email and password are required' });
  }
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
    return res.status(400).json({ message: 'Enter a valid email' });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' });
  }
  if (await User.exists({ email: email.trim().toLowerCase() })) {
    return res.status(409).json({ message: 'Email is already registered' });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashed });
  res.status(201).json(session(user));
}

async function login(req, res) {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  const matches = user && (await bcrypt.compare(password, user.password));

  // Same message for both cases, so nobody can guess which emails exist
  if (!matches) return res.status(401).json({ message: 'Invalid email or password' });

  // Accounts created before status pages existed get their link saved now
  if (user.$isDefault('statusSlug')) {
    await User.updateOne({ _id: user._id }, { statusSlug: user.statusSlug });
  }
  res.json(session(user));
}

module.exports = { register, login };
