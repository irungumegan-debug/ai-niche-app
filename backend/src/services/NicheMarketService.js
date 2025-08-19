const NicheMarket = require('../models/NicheMarket');
const { Configuration, OpenAIApi } = require('openai');

class NicheMarketService {
  constructor() {
    this.configuration = new Configuration({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.openai = new OpenAIApi(this.configuration);
  }

  /**
   * Create a new niche market definition
   * @param {Object} nicheData - Niche market data
   * @param {String} userId - User ID
   * @returns {Promise<Object>} Created niche market
   */
  async createNicheMarket(nicheData, userId) {
    try {
      const nicheMarket = new NicheMarket({
        ...nicheData,
        user: userId
      });

      await nicheMarket.save();
      return nicheMarket;
    } catch (error) {
      throw new Error(`Failed to create niche market: ${error.message}`);
    }
  }

  /**
   * Get niche market by ID
   * @param {String} id - Niche market ID
   * @param {String} userId - User ID
   * @returns {Promise<Object>} Niche market
   */
  async getNicheMarketById(id, userId) {
    try {
      const nicheMarket = await NicheMarket.findOne({ _id: id, user: userId });
      if (!nicheMarket) {
        throw new Error('Niche market not found');
      }
      return nicheMarket;
    } catch (error) {
      throw new Error(`Failed to get niche market: ${error.message}`);
    }
  }

  /**
   * Get all niche markets for a user
   * @param {String} userId - User ID
   * @returns {Promise<Array>} List of niche markets
   */
  async getUserNicheMarkets(userId) {
    try {
      return await NicheMarket.find({ user: userId }).sort({ createdAt: -1 });
    } catch (error) {
      throw new Error(`Failed to get user niche markets: ${error.message}`);
    }
  }

  /**
   * Update a niche market
   * @param {String} id - Niche market ID
   * @param {Object} updates - Fields to update
   * @param {String} userId - User ID
   * @returns {Promise<Object>} Updated niche market
   */
  async updateNicheMarket(id, updates, userId) {
    try {
      const nicheMarket = await NicheMarket.findOne({ _id: id, user: userId });
      if (!nicheMarket) {
        throw new Error('Niche market not found');
      }

      // Apply updates
      Object.keys(updates).forEach(key => {
        nicheMarket[key] = updates[key];
      });

      await nicheMarket.save();
      return nicheMarket;
    } catch (error) {
      throw new Error(`Failed to update niche market: ${error.message}`);
    }
  }

  /**
   * Delete a niche market
   * @param {String} id - Niche market ID
   * @param {String} userId - User ID
   * @returns {Promise<Boolean>} Success status
   */
  async deleteNicheMarket(id, userId) {
    try {
      const result = await NicheMarket.deleteOne({ _id: id, user: userId });
      if (result.deletedCount === 0) {
        throw new Error('Niche market not found');
      }
      return true;
    } catch (error) {
      throw new Error(`Failed to delete niche market: ${error.message}`);
    }
  }

  /**
   * Generate niche market suggestions based on input
   * @param {String} input - User input description
   * @returns {Promise<Object>} Niche market suggestion
   */
  async generateNicheSuggestion(input) {
    try {
      const prompt = `Generate a detailed niche market definition based on this description: "${input}"

Provide the following information in JSON format:
{
  "name": "[concise name for this niche]",
  "description": "[detailed description]",
  "industry": "[primary industry]",
  "subIndustry": "[specific sub-industry]",
  "targetAudience": {
    "demographics": {
      "ageRange": {"min": [number], "max": [number]},
      "gender": ["array of relevant genders"],
      "income": ["income brackets"],
      "education": ["education levels"],
      "occupation": ["relevant occupations"]
    },
    "psychographics": {
      "interests": ["array of interests"],
      "values": ["array of values"],
      "lifestyle": ["array of lifestyle characteristics"],
      "behaviors": ["array of behaviors"],
      "painPoints": ["array of pain points"]
    },
    "generation": ["relevant generations like Gen Z, Millennials, etc."]
  },
  "geography": {
    "regions": ["array of regions"],
    "countries": ["array of countries"],
    "cities": ["array of cities"],
    "isLocal": [boolean],
    "isGlobal": [boolean],
    "languages": ["array of languages"],
    "culturalContexts": ["array of cultural contexts"]
  },
  "marketSize": {
    "estimatedValue": [number],
    "currency": "USD",
    "growthRate": [number as percentage],
    "competitionLevel": "[low/medium/high]"
  },
  "keywords": [
    {"word": "[keyword]", "relevance": [0-10], "competition": [0-10], "searchVolume": [estimated monthly searches]}
  ],
  "competitors": [
    {"name": "[competitor name]", "website": "[website url]", "strengths": ["array of strengths"], "weaknesses": ["array of weaknesses"]}
  ],
  "contentPreferences": {
    "formats": ["array of preferred content formats"],
    "platforms": ["array of platforms"],
    "tones": ["array of tones"],
    "styles": ["array of styles"],
    "topics": ["array of topics"]
  },
  "seasonality": {
    "peakMonths": [array of month numbers 1-12],
    "events": [{"name": "[event name]", "month": [month number], "day": [day number]}]
  }
}`;

      const completion = await this.openai.createCompletion({
        model: "text-davinci-003",
        prompt,
        max_tokens: 2000,
        temperature: 0.7
      });

      const responseText = completion.data.choices[0].text.trim();
      let nicheData;

      try {
        // Extract JSON from response
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          nicheData = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('Could not parse JSON from response');
        }
      } catch (parseError) {
        throw new Error(`Failed to parse niche suggestion: ${parseError.message}`);
      }

      return nicheData;
    } catch (error) {
      throw new Error(`Failed to generate niche suggestion: ${error.message}`);
    }
  }

  /**
   * Find similar niches to a given niche
   * @param {String} nicheId - Niche market ID
   * @returns {Promise<Array>} Similar niches
   */
  async findSimilarNiches(nicheId) {
    try {
      const nicheMarket = await NicheMarket.findById(nicheId);
      if (!nicheMarket) {
        throw new Error('Niche market not found');
      }

      // Find similar niches based on industry, target audience, and region
      const similarNiches = await NicheMarket.find({
        _id: { $ne: nicheId },
        industry: nicheMarket.industry,
        $or: [
          { 'geography.regions': { $in: nicheMarket.geography.regions } },
          { 'targetAudience.demographics.gender': { $in: nicheMarket.targetAudience.demographics.gender } },
          { 'targetAudience.psychographics.interests': { $in: nicheMarket.targetAudience.psychographics.interests } }
        ]
      }).limit(5);

      return similarNiches;
    } catch (error) {
      throw new Error(`Failed to find similar niches: ${error.message}`);
    }
  }

  /**
   * Get public niche markets
   * @param {Object} filters - Filter criteria
   * @returns {Promise<Array>} Public niche markets
   */
  async getPublicNicheMarkets(filters = {}) {
    try {
      const query = { isPublic: true };

      // Apply filters
      if (filters.industry) query.industry = filters.industry;
      if (filters.region) query['geography.regions'] = filters.region;
      if (filters.audience) query['targetAudience.generation'] = filters.audience;

      return await NicheMarket.find(query)
        .sort({ createdAt: -1 })
        .limit(20);
    } catch (error) {
      throw new Error(`Failed to get public niche markets: ${error.message}`);
    }
  }
}

module.exports = new NicheMarketService();