const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { verifyGoogleToken } = require('../services/google');
const { sendWebhook } = require('../services/alerts');
const { isSafeUrl } = require('../utils/urlSafety');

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
  const matches = Boolean(user?.password) && (await bcrypt.compare(password, user.password));

  // Same message for both cases, so nobody can guess which emails exist
  if (!matches) return res.status(401).json({ message: 'Invalid email or password' });

  // Accounts created before status pages existed get their link saved now
  if (user.$isDefault('statusSlug')) {
    await User.updateOne({ _id: user._id }, { statusSlug: user.statusSlug });
  }
  res.json(session(user));
}

async function readGoogle(req, res) {
  if (!process.env.GOOGLE_CLIENT_ID) {
    res.status(503).json({ message: 'Google sign-in is not set up' });
    return null;
  }
  try {
    return await verifyGoogleToken(req.body?.credential);
  } catch {
    res.status(401).json({ message: 'Google sign-in failed' });
    return null;
  }
}

async function google(req, res) {
  const profile = await readGoogle(req, res);
  if (!profile) return;

  let user = await User.findOne({ googleId: profile.googleId });
  if (!user) {
    // Never merge silently: our email sign-up does not prove who owns an address
    if (await User.exists({ email: profile.email })) {
      return res.status(409).json({
        message: 'This email already has an account. Log in with your password, then connect Google in Settings.',
      });
    }
    user = await User.create(profile);
  }
  res.json(session(user));
}

// Connects Google to the account that is already logged in
async function linkGoogle(req, res) {
  const profile = await readGoogle(req, res);
  if (!profile) return;

  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: 'Account not found' });
  if (user.email !== profile.email) {
    return res.status(400).json({ message: 'Choose the Google account with the same email' });
  }
  user.googleId = profile.googleId;
  await user.save();
  res.json(account(user));
}

const account = (user) => ({
  name: user.name,
  email: user.email,
  webhookUrl: user.webhookUrl,
  hasGoogle: Boolean(user.googleId),
});

async function getAccount(req, res) {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: 'Account not found' });
  res.json(account(user));
}

async function updateAccount(req, res) {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: 'Account not found' });

  const { name, webhookUrl } = req.body || {};
  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ message: 'Name cannot be empty' });
    }
    user.name = name;
  }
  if (webhookUrl !== undefined) {
    const url = typeof webhookUrl === 'string' ? webhookUrl.trim() : null;
    if (url === null || (url && !(url.startsWith('https://') && (await isSafeUrl(url))))) {
      return res.status(400).json({ message: 'Enter a public https webhook URL' });
    }
    user.webhookUrl = url;
  }
  await user.save();
  res.json(account(user));
}

async function testWebhook(req, res) {
  const user = await User.findById(req.userId);
  if (!(await sendWebhook(user?.webhookUrl, 'Test alert from OpsPulse'))) {
    return res.status(400).json({ message: 'Could not send. Save a valid webhook URL first.' });
  }
  res.json({ message: 'Test alert sent' });
}

module.exports = { register, login, google, linkGoogle, getAccount, updateAccount, testWebhook };
