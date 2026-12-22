const crypto = require('crypto');
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true }, // bcrypt hash, never plain text
    // Random ID used in the public status page link
    statusSlug: { type: String, unique: true, sparse: true, default: () => crypto.randomBytes(8).toString('hex') },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
