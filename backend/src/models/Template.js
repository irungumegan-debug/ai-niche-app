const mongoose = require('mongoose');

const TemplateSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    enum: ['article', 'social', 'email', 'video', 'podcast', 'workflow', 'style'],
    required: true
  },
  tags: [String],
  templateType: {
    type: String,
    enum: ['content', 'workflow', 'style', 'niche'],
    required: true
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  isPremium: {
    type: Boolean,
    default: false
  },
  price: {
    type: Number,
    default: 0
  },
  downloads: {
    type: Number,
    default: 0
  },
  rating: {
    average: {
      type: Number,
      default: 0
    },
    count: {
      type: Number,
      default: 0
    }
  },
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: Number,
    comment: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  content: {
    structure: Object, // JSON structure of the template
    variables: [{
      name: String,
      description: String,
      type: String,
      required: Boolean,
      defaultValue: String
    }],
    previewImage: String,
    sampleOutput: String
  },
  workflow: {
    steps: [{
      name: String,
      description: String,
      type: String,
      settings: Object
    }]
  },
  style: {
    tone: [String],
    voice: String,
    formatting: Object
  },
  niche: {
    targetAudience: [String],
    industry: String,
    region: String,
    keywords: [String]
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field on save
TemplateSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Create text index for search functionality
TemplateSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Template', TemplateSchema);