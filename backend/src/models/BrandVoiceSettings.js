const mongoose = require('mongoose');

const BrandVoiceSettingsSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    enabled: {
      type: Boolean,
      default: false,
    },
    tone: {
      type: String,
      enum: ['professional', 'casual', 'friendly', 'authoritative', 'humorous', 'formal', 'custom'],
      default: 'professional',
    },
    customTone: {
      type: String,
      trim: true,
    },
    style: {
      type: String,
      enum: ['concise', 'detailed', 'conversational', 'technical', 'storytelling', 'persuasive', 'custom'],
      default: 'conversational',
    },
    customStyle: {
      type: String,
      trim: true,
    },
    vocabulary: {
      type: String,
      enum: ['simple', 'advanced', 'technical', 'industry-specific', 'custom'],
      default: 'simple',
    },
    customVocabulary: {
      type: String,
      trim: true,
    },
    brandPersonality: {
      type: [String],
      default: [],
    },
    avoidWords: {
      type: [String],
      default: [],
    },
    preferredWords: {
      type: [String],
      default: [],
    },
    trainingStatus: {
      type: String,
      enum: ['not_started', 'in_progress', 'completed', 'failed'],
      default: 'not_started',
    },
    lastTrainedAt: {
      type: Date,
    },
    voiceProfile: {
      type: Object,
      default: {},
    },
    customInstructions: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('BrandVoiceSettings', BrandVoiceSettingsSchema);