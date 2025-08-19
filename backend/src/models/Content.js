const mongoose = require('mongoose');

const ContentSchema = new mongoose.Schema({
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
  contentType: {
    type: String,
    enum: ['article', 'caption', 'video', 'image', 'podcast', 'social', 'email'],
    required: true
  },
  format: {
    type: String,
    enum: ['text', 'html', 'markdown', 'image', 'video', 'audio'],
    required: true
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  content: {
    text: String,
    html: String,
    markdown: String,
    mediaUrls: [String],
    thumbnailUrl: String
  },
  niche: {
    name: String,
    targetAudience: [String],
    region: String,
    industry: String
  },
  seo: {
    keywords: [String],
    metaTitle: String,
    metaDescription: String,
    focusKeyphrase: String,
    readabilityScore: Number,
    seoScore: Number
  },
  tone: [String],
  style: [String],
  publishedAt: Date,
  publishedUrls: [{
    platform: String,
    url: String,
    publishedAt: Date
  }],
  analytics: {
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    shares: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    conversions: { type: Number, default: 0 }
  },
  generationPrompt: String,
  generationSettings: {
    temperature: Number,
    maxTokens: Number,
    model: String
  },
  tags: [String],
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
ContentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Create text index for search functionality
ContentSchema.index({ title: 'text', 'content.text': 'text', 'content.html': 'text', 'content.markdown': 'text' });

module.exports = mongoose.model('Content', ContentSchema);