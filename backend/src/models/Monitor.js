const mongoose = require('mongoose');

// A website or API being watched
const monitorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    url: { type: String, required: true, trim: true, maxlength: 500 },
    status: { type: String, enum: ['PENDING', 'UP', 'DOWN'], default: 'PENDING' },
    isPaused: { type: Boolean, default: false },
    interval: { type: Number, enum: [1, 5, 15], default: 1 }, // minutes between checks
    failureCount: { type: Number, default: 0 },
    lastCheckedAt: Date,
    lastResponseTime: Number,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Monitor', monitorSchema);
