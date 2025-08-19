const AIContentService = require('../services/AIContentService');
const Content = require('../models/Content');

/**
 * Content controller for handling content generation and management
 */
const contentController = {
  /**
   * Generate content based on type and parameters
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async generateContent(req, res) {
    try {
      const { contentType } = req.body;
      const userId = req.user.id; // From auth middleware
      
      let result;
      
      switch (contentType) {
        case 'article':
        case 'caption':
        case 'social':
        case 'email':
          result = await AIContentService.generateTextContent({
            userId,
            ...req.body
          });
          break;
          
        case 'image':
          result = await AIContentService.generateImageContent({
            userId,
            ...req.body
          });
          break;
          
        case 'podcast':
          result = await AIContentService.generateAudioContent({
            userId,
            ...req.body
          });
          break;
          
        case 'video':
          result = await AIContentService.generateVideoContent({
            userId,
            ...req.body
          });
          break;
          
        default:
          return res.status(400).json({ message: 'Invalid content type' });
      }
      
      return res.status(200).json(result);
    } catch (error) {
      console.error('Error generating content:', error);
      return res.status(500).json({ 
        message: error.message || 'Error generating content' 
      });
    }
  },
  
  /**
   * Get content by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getContentById(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      const content = await Content.findOne({ _id: id, user: userId });
      
      if (!content) {
        return res.status(404).json({ message: 'Content not found' });
      }
      
      return res.status(200).json(content);
    } catch (error) {
      console.error('Error fetching content:', error);
      return res.status(500).json({ 
        message: error.message || 'Error fetching content' 
      });
    }
  },
  
  /**
   * Get all content for a user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getUserContent(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 10, contentType, status } = req.query;
      
      const query = { user: userId };
      
      if (contentType) query.contentType = contentType;
      if (status) query.status = status;
      
      const options = {
        sort: { createdAt: -1 },
        page: parseInt(page),
        limit: parseInt(limit)
      };
      
      const contents = await Content.find(query)
        .sort(options.sort)
        .skip((options.page - 1) * options.limit)
        .limit(options.limit);
      
      const total = await Content.countDocuments(query);
      
      return res.status(200).json({
        contents,
        totalPages: Math.ceil(total / options.limit),
        currentPage: options.page,
        total
      });
    } catch (error) {
      console.error('Error fetching user content:', error);
      return res.status(500).json({ 
        message: error.message || 'Error fetching user content' 
      });
    }
  },
  
  /**
   * Update content
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateContent(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;
      
      // Prevent updating certain fields
      delete updates.user;
      delete updates.createdAt;
      
      const content = await Content.findOne({ _id: id, user: userId });
      
      if (!content) {
        return res.status(404).json({ message: 'Content not found' });
      }
      
      // Update content
      Object.keys(updates).forEach(key => {
        content[key] = updates[key];
      });
      
      await content.save();
      
      return res.status(200).json(content);
    } catch (error) {
      console.error('Error updating content:', error);
      return res.status(500).json({ 
        message: error.message || 'Error updating content' 
      });
    }
  },
  
  /**
   * Delete content
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteContent(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      const content = await Content.findOne({ _id: id, user: userId });
      
      if (!content) {
        return res.status(404).json({ message: 'Content not found' });
      }
      
      await content.remove();
      
      return res.status(200).json({ message: 'Content deleted successfully' });
    } catch (error) {
      console.error('Error deleting content:', error);
      return res.status(500).json({ 
        message: error.message || 'Error deleting content' 
      });
    }
  },
  
  /**
   * Publish content to external platforms
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async publishContent(req, res) {
    try {
      const { id } = req.params;
      const { platforms } = req.body;
      const userId = req.user.id;
      
      if (!platforms || !Array.isArray(platforms) || platforms.length === 0) {
        return res.status(400).json({ message: 'Please specify platforms to publish to' });
      }
      
      const content = await Content.findOne({ _id: id, user: userId });
      
      if (!content) {
        return res.status(404).json({ message: 'Content not found' });
      }
      
      // This would integrate with various platform APIs
      // For now, we'll simulate the response
      const publishedUrls = platforms.map(platform => ({
        platform,
        url: `https://${platform}.com/post/${Date.now()}`,
        publishedAt: new Date()
      }));
      
      // Update content with published URLs
      content.publishedUrls = [...(content.publishedUrls || []), ...publishedUrls];
      content.status = 'published';
      content.publishedAt = new Date();
      
      await content.save();
      
      return res.status(200).json({
        message: 'Content published successfully',
        publishedUrls
      });
    } catch (error) {
      console.error('Error publishing content:', error);
      return res.status(500).json({ 
        message: error.message || 'Error publishing content' 
      });
    }
  }
};

module.exports = contentController;