const mongoose = require('mongoose');

const BrandVoiceSampleSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    contentType: {
      type: String,
      enum: ['text', 'article', 'social', 'email', 'ad', 'other'],
      default: 'text',
    },
    source: {
      type: String,
      enum: ['user-uploaded', 'imported', 'generated'],
      default: 'user-uploaded',
    },
    tags: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['active', 'archived'],
      default: 'active',
    },
  },
  { timestamps: true }
);

// Create compound index for efficient queries
BrandVoiceSampleSchema.index({ user: 1, createdAt: -1 });
BrandVoiceSampleSchema.index({ user: 1, contentType: 1 });

module.exports = mongoose.model('BrandVoiceSample', BrandVoiceSampleSchema);