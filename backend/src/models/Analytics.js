const mongoose = require('mongoose');

const AnalyticsSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Content'
  },
  type: {
    type: String,
    enum: ['view', 'like', 'share', 'comment', 'click', 'conversion', 'impression'],
    required: true
  },
  platform: {
    type: String,
    enum: ['website', 'facebook', 'instagram', 'twitter', 'linkedin', 'youtube', 'tiktok', 'email', 'other'],
    required: true
  },
  source: String,
  medium: String,
  campaign: String,
  referrer: String,
  device: {
    type: String,
    enum: ['desktop', 'mobile', 'tablet', 'other']
  },
  browser: String,
  os: String,
  country: String,
  region: String,
  city: String,
  ipAddress: String,
  userAgent: String,
  timestamp: {
    type: Date,
    default: Date.now
  },
  metadata: Object // Additional platform-specific data
});

// Create compound index for efficient querying
AnalyticsSchema.index({ user: 1, content: 1, type: 1, timestamp: 1 });
AnalyticsSchema.index({ timestamp: 1 }); // For time-based queries

module.exports = mongoose.model('Analytics', AnalyticsSchema);