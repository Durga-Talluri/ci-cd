const mongoose = require('mongoose');

const functionalTestSchema = new mongoose.Schema({
  testName: String,
  status: {
    type: String,
    enum: ['pass', 'fail'],
    required: true
  },
  notes: String
}, { _id: false });

const alertSchema = new mongoose.Schema({
  metric: String,
  value: Number,
  threshold: Number
}, { _id: false });

const auditResultSchema = new mongoose.Schema({
  auditId: {
    type: String,
    required: true,
    unique: true
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    default: null
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  url: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  metrics: {
    performance: {
      type: Number,
      min: 0,
      max: 100
    },
    accessibility: {
      type: Number,
      min: 0,
      max: 100
    },
    seo: {
      type: Number,
      min: 0,
      max: 100
    },
    bestPractices: {
      type: Number,
      min: 0,
      max: 100
    }
  },
  functionalTests: [functionalTestSchema],
  alerts: [alertSchema],
  rawReport: {
    type: mongoose.Schema.Types.Mixed
  }
});

module.exports = mongoose.model('AuditResult', auditResultSchema);

