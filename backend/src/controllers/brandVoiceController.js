const BrandVoiceService = require('../services/BrandVoiceService');

const brandVoiceController = {
  /**
   * Get brand voice settings
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  getBrandVoiceSettings: async (req, res) => {
    try {
      const userId = req.user.id;
      const settings = await BrandVoiceService.getBrandVoiceSettings(userId);
      res.json(settings);
    } catch (error) {
      console.error('Error in getBrandVoiceSettings:', error);
      res.status(500).json({ message: error.message });
    }
  },

  /**
   * Update brand voice settings
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  updateBrandVoiceSettings: async (req, res) => {
    try {
      const userId = req.user.id;
      const settings = req.body;
      const updatedSettings = await BrandVoiceService.updateBrandVoiceSettings(userId, settings);
      res.json(updatedSettings);
    } catch (error) {
      console.error('Error in updateBrandVoiceSettings:', error);
      res.status(500).json({ message: error.message });
    }
  },

  /**
   * Add sample content for brand voice training
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  addSampleContent: async (req, res) => {
    try {
      const userId = req.user.id;
      const sampleData = req.body;
      
      // Validate required fields
      if (!sampleData.title || !sampleData.content) {
        return res.status(400).json({ message: 'Title and content are required' });
      }
      
      const newSample = await BrandVoiceService.addSampleContent(userId, sampleData);
      res.status(201).json(newSample);
    } catch (error) {
      console.error('Error in addSampleContent:', error);
      res.status(500).json({ message: error.message });
    }
  },

  /**
   * Get all sample content for a user
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  getSampleContent: async (req, res) => {
    try {
      const userId = req.user.id;
      const samples = await BrandVoiceService.getSampleContent(userId);
      res.json(samples);
    } catch (error) {
      console.error('Error in getSampleContent:', error);
      res.status(500).json({ message: error.message });
    }
  },

  /**
   * Delete a sample content
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  deleteSampleContent: async (req, res) => {
    try {
      const userId = req.user.id;
      const sampleId = req.params.sampleId;
      
      const result = await BrandVoiceService.deleteSampleContent(sampleId, userId);
      res.json(result);
    } catch (error) {
      console.error('Error in deleteSampleContent:', error);
      res.status(500).json({ message: error.message });
    }
  },

  /**
   * Train brand voice model
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  trainBrandVoice: async (req, res) => {
    try {
      const userId = req.user.id;
      const result = await BrandVoiceService.trainBrandVoice(userId);
      res.json(result);
    } catch (error) {
      console.error('Error in trainBrandVoice:', error);
      res.status(500).json({ message: error.message });
    }
  },

  /**
   * Get training status
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  getTrainingStatus: async (req, res) => {
    try {
      const userId = req.user.id;
      const status = await BrandVoiceService.getTrainingStatus(userId);
      res.json(status);
    } catch (error) {
      console.error('Error in getTrainingStatus:', error);
      res.status(500).json({ message: error.message });
    }
  },

  /**
   * Generate content with brand voice
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  generateWithBrandVoice: async (req, res) => {
    try {
      const userId = req.user.id;
      const contentData = req.body;
      
      // Validate required fields
      if (!contentData.prompt) {
        return res.status(400).json({ message: 'Prompt is required' });
      }
      
      const generatedContent = await BrandVoiceService.generateWithBrandVoice(userId, contentData);
      res.json(generatedContent);
    } catch (error) {
      console.error('Error in generateWithBrandVoice:', error);
      res.status(500).json({ message: error.message });
    }
  },

  /**
   * Analyze brand voice
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  analyzeBrandVoice: async (req, res) => {
    try {
      const userId = req.user.id;
      const analysis = await BrandVoiceService.analyzeBrandVoice(userId);
      res.json(analysis);
    } catch (error) {
      console.error('Error in analyzeBrandVoice:', error);
      res.status(500).json({ message: error.message });
    }
  },
};

module.exports = brandVoiceController;