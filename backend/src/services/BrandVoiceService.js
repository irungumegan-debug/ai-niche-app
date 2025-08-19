const OpenAI = require('openai');
const User = require('../models/User');
const BrandVoiceSample = require('../models/BrandVoiceSample');
const { checkApiUsage, updateApiUsage } = require('../utils/apiUsageTracker');

class BrandVoiceService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  /**
   * Get brand voice settings for a user
   * @param {string} userId - User ID
   * @returns {Object} Brand voice settings
   */
  async getBrandVoiceSettings(userId) {
    try {
      const user = await User.findById(userId).select('brandVoice');
      if (!user) {
        throw new Error('User not found');
      }
      return user.brandVoice || {};
    } catch (error) {
      console.error('Error getting brand voice settings:', error);
      throw error;
    }
  }

  /**
   * Update brand voice settings for a user
   * @param {string} userId - User ID
   * @param {Object} settings - Brand voice settings
   * @returns {Object} Updated brand voice settings
   */
  async updateBrandVoiceSettings(userId, settings) {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      user.brandVoice = {
        ...user.brandVoice,
        ...settings,
      };

      await user.save();
      return user.brandVoice;
    } catch (error) {
      console.error('Error updating brand voice settings:', error);
      throw error;
    }
  }

  /**
   * Add a sample content for brand voice training
   * @param {string} userId - User ID
   * @param {Object} sampleData - Sample content data
   * @returns {Object} Created sample
   */
  async addSampleContent(userId, sampleData) {
    try {
      const newSample = new BrandVoiceSample({
        user: userId,
        title: sampleData.title,
        content: sampleData.content,
        contentType: sampleData.contentType || 'text',
        source: sampleData.source || 'user-uploaded',
        tags: sampleData.tags || [],
      });

      await newSample.save();
      return newSample;
    } catch (error) {
      console.error('Error adding sample content:', error);
      throw error;
    }
  }

  /**
   * Get all sample content for a user
   * @param {string} userId - User ID
   * @returns {Array} List of samples
   */
  async getSampleContent(userId) {
    try {
      const samples = await BrandVoiceSample.find({ user: userId })
        .sort({ createdAt: -1 });
      return samples;
    } catch (error) {
      console.error('Error getting sample content:', error);
      throw error;
    }
  }

  /**
   * Delete a sample content
   * @param {string} sampleId - Sample ID
   * @param {string} userId - User ID
   * @returns {Object} Deletion result
   */
  async deleteSampleContent(sampleId, userId) {
    try {
      const result = await BrandVoiceSample.deleteOne({
        _id: sampleId,
        user: userId,
      });

      if (result.deletedCount === 0) {
        throw new Error('Sample not found or not authorized to delete');
      }

      return { success: true, message: 'Sample deleted successfully' };
    } catch (error) {
      console.error('Error deleting sample content:', error);
      throw error;
    }
  }

  /**
   * Train brand voice model based on user samples
   * @param {string} userId - User ID
   * @returns {Object} Training result
   */
  async trainBrandVoice(userId) {
    try {
      // Check if user has enough API credits
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      await checkApiUsage(userId, 'brandVoiceTraining');

      // Get all samples for the user
      const samples = await BrandVoiceSample.find({ user: userId });
      if (samples.length < 3) {
        throw new Error('At least 3 content samples are required for training');
      }

      // Get user's brand voice settings
      const brandVoiceSettings = user.brandVoice || {};

      // Prepare training data
      const trainingData = samples.map(sample => sample.content).join('\n\n');

      // Use OpenAI to analyze the content and extract brand voice characteristics
      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are a brand voice analysis expert. Analyze the provided content samples and extract key characteristics of the brand voice."
          },
          {
            role: "user",
            content: `Analyze these content samples and provide a detailed breakdown of the brand voice characteristics, including tone, style, vocabulary preferences, sentence structures, and any unique patterns:\n\n${trainingData}`
          }
        ],
        max_tokens: 1000,
      });

      // Extract brand voice analysis
      const brandVoiceAnalysis = response.choices[0].message.content;

      // Update user's brand voice settings with the analysis
      user.brandVoice = {
        ...brandVoiceSettings,
        analysis: brandVoiceAnalysis,
        lastTrainedAt: new Date(),
        status: 'trained',
      };

      await user.save();

      // Update API usage
      await updateApiUsage(userId, 'brandVoiceTraining');

      return {
        success: true,
        message: 'Brand voice trained successfully',
        analysis: brandVoiceAnalysis,
      };
    } catch (error) {
      console.error('Error training brand voice:', error);
      throw error;
    }
  }

  /**
   * Get training status for a user's brand voice
   * @param {string} userId - User ID
   * @returns {Object} Training status
   */
  async getTrainingStatus(userId) {
    try {
      const user = await User.findById(userId).select('brandVoice');
      if (!user) {
        throw new Error('User not found');
      }

      const samples = await BrandVoiceSample.countDocuments({ user: userId });

      return {
        status: user.brandVoice?.status || 'untrained',
        lastTrainedAt: user.brandVoice?.lastTrainedAt || null,
        samplesCount: samples,
        minimumSamplesRequired: 3,
        readyForTraining: samples >= 3,
      };
    } catch (error) {
      console.error('Error getting training status:', error);
      throw error;
    }
  }

  /**
   * Generate content using the user's brand voice
   * @param {string} userId - User ID
   * @param {Object} contentData - Content generation data
   * @returns {Object} Generated content
   */
  async generateWithBrandVoice(userId, contentData) {
    try {
      // Check if user has enough API credits
      await checkApiUsage(userId, 'contentGeneration');

      // Get user's brand voice settings
      const user = await User.findById(userId).select('brandVoice');
      if (!user) {
        throw new Error('User not found');
      }

      if (!user.brandVoice || user.brandVoice.status !== 'trained') {
        throw new Error('Brand voice has not been trained yet');
      }

      // Prepare prompt with brand voice characteristics
      const brandVoiceAnalysis = user.brandVoice.analysis || '';
      const prompt = `
        Content request: ${contentData.prompt}
        
        Topic: ${contentData.topic || 'Not specified'}
        
        Target audience: ${contentData.audience || 'General audience'}
        
        Content type: ${contentData.contentType || 'Article'}
        
        Brand voice characteristics to follow:
        ${brandVoiceAnalysis}
        
        Additional instructions: ${contentData.instructions || 'None'}
        
        Generate content that matches this brand voice perfectly.
      `;

      // Generate content with OpenAI
      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are an expert content creator who can perfectly mimic a specific brand voice. Generate content that matches the provided brand voice characteristics exactly."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 2000,
      });

      // Extract generated content
      const generatedContent = response.choices[0].message.content;

      // Update API usage
      await updateApiUsage(userId, 'contentGeneration');

      return {
        content: generatedContent,
        prompt: contentData.prompt,
        brandVoiceApplied: true,
      };
    } catch (error) {
      console.error('Error generating content with brand voice:', error);
      throw error;
    }
  }

  /**
   * Analyze the user's brand voice
   * @param {string} userId - User ID
   * @returns {Object} Brand voice analysis
   */
  async analyzeBrandVoice(userId) {
    try {
      const user = await User.findById(userId).select('brandVoice');
      if (!user) {
        throw new Error('User not found');
      }

      if (!user.brandVoice || user.brandVoice.status !== 'trained') {
        throw new Error('Brand voice has not been trained yet');
      }

      // Get samples for additional analysis
      const samples = await BrandVoiceSample.find({ user: userId }).select('content');
      const sampleTexts = samples.map(sample => sample.content);

      // Use OpenAI to provide a more detailed analysis
      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are a brand voice analysis expert. Provide a detailed breakdown of the brand voice characteristics."
          },
          {
            role: "user",
            content: `Here is the current brand voice analysis:\n\n${user.brandVoice.analysis}\n\nBased on this analysis and the following content samples, provide a more detailed breakdown of the brand voice, including tone, style, vocabulary preferences, sentence structures, and any unique patterns. Also suggest ways to strengthen and improve the brand voice.\n\n${sampleTexts.join('\n\n')}`
          }
        ],
        max_tokens: 1500,
      });

      // Extract detailed analysis
      const detailedAnalysis = response.choices[0].message.content;

      return {
        currentAnalysis: user.brandVoice.analysis,
        detailedAnalysis,
        lastTrainedAt: user.brandVoice.lastTrainedAt,
        samplesCount: samples.length,
      };
    } catch (error) {
      console.error('Error analyzing brand voice:', error);
      throw error;
    }
  }
}

module.exports = new BrandVoiceService();