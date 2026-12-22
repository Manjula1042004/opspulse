const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true, maxlength: 500 },
  createdAt: { type: Date, default: Date.now },
});

// A period during which a monitor was failing
const incidentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    monitor: { type: mongoose.Schema.Types.ObjectId, ref: 'Monitor', required: true },
    status: { type: String, enum: ['OPEN', 'ACKNOWLEDGED', 'RESOLVED'], default: 'OPEN' },
    isOpen: { type: Boolean, default: true },
    reason: String,
    notes: [noteSchema],
    resolvedAt: Date,
  },
  { timestamps: true }
);

// The database itself refuses a second open incident for the same monitor
incidentSchema.index({ monitor: 1 }, { unique: true, partialFilterExpression: { isOpen: true } });

module.exports = mongoose.model('Incident', incidentSchema);
