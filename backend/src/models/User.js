const crypto = require('crypto');
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: String, // bcrypt hash; empty for accounts created with Google
    googleId: { type: String, unique: true, sparse: true },
    webhookUrl: { type: String, maxlength: 500, default: '' }, // Discord or Slack alerts
    // Random ID used in the public status page link
    statusSlug: { type: String, unique: true, sparse: true, default: () => crypto.randomBytes(8).toString('hex') },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
