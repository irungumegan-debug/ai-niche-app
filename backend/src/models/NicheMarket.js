const mongoose = require('mongoose');

const NicheMarketSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  industry: {
    type: String,
    required: true,
    trim: true
  },
  subIndustry: String,
  targetAudience: {
    demographics: {
      ageRange: {
        min: Number,
        max: Number
      },
      gender: [String],
      income: [String],
      education: [String],
      occupation: [String]
    },
    psychographics: {
      interests: [String],
      values: [String],
      lifestyle: [String],
      behaviors: [String],
      painPoints: [String]
    },
    generation: [String] // Gen Z, Millennials, Gen X, etc.
  },
  geography: {
    regions: [String],
    countries: [String],
    cities: [String],
    isLocal: Boolean,
    isGlobal: Boolean,
    languages: [String],
    culturalContexts: [String]
  },
  marketSize: {
    estimatedValue: Number,
    currency: {
      type: String,
      default: 'USD'
    },
    growthRate: Number,
    competitionLevel: {
      type: String,
      enum: ['low', 'medium', 'high']
    }
  },
  keywords: [{
    word: String,
    relevance: Number,
    competition: Number,
    searchVolume: Number
  }],
  competitors: [{
    name: String,
    website: String,
    strengths: [String],
    weaknesses: [String],
    marketShare: Number
  }],
  contentPreferences: {
    formats: [String],
    platforms: [String],
    tones: [String],
    styles: [String],
    topics: [String]
  },
  seasonality: {
    peakMonths: [Number], // 1-12 for Jan-Dec
    events: [{
      name: String,
      month: Number,
      day: Number
    }]
  },
  isPublic: {
    type: Boolean,
    default: false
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
NicheMarketSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Create text index for search functionality
NicheMarketSchema.index({ 
  name: 'text', 
  description: 'text', 
  industry: 'text',
  'targetAudience.psychographics.interests': 'text',
  'geography.regions': 'text',
  'geography.countries': 'text'
});

module.exports = mongoose.model('NicheMarket', NicheMarketSchema);