const mongoose = require('mongoose');

// The result of one visit to a monitored URL
const checkSchema = new mongoose.Schema({
  monitor: { type: mongoose.Schema.Types.ObjectId, ref: 'Monitor', required: true },
  isUp: { type: Boolean, required: true },
  statusCode: Number,
  responseTime: Number,
  error: String,
  createdAt: { type: Date, default: Date.now, expires: '7d' }, // old results are removed
});

checkSchema.index({ monitor: 1, createdAt: -1 });

module.exports = mongoose.model('Check', checkSchema);
