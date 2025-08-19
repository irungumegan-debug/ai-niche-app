const NicheMarketService = require('../services/NicheMarketService');

/**
 * Controller for niche market operations
 */
const nicheMarketController = {
  /**
   * Create a new niche market
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createNicheMarket(req, res) {
    try {
      const userId = req.user.id;
      const nicheData = req.body;
      
      const nicheMarket = await NicheMarketService.createNicheMarket(nicheData, userId);
      
      return res.status(201).json(nicheMarket);
    } catch (error) {
      console.error('Error creating niche market:', error);
      return res.status(500).json({ 
        message: error.message || 'Error creating niche market' 
      });
    }
  },
  
  /**
   * Get niche market by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getNicheMarketById(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      const nicheMarket = await NicheMarketService.getNicheMarketById(id, userId);
      
      return res.status(200).json(nicheMarket);
    } catch (error) {
      console.error('Error fetching niche market:', error);
      return res.status(error.message.includes('not found') ? 404 : 500).json({ 
        message: error.message || 'Error fetching niche market' 
      });
    }
  },
  
  /**
   * Get all niche markets for a user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getUserNicheMarkets(req, res) {
    try {
      const userId = req.user.id;
      
      const nicheMarkets = await NicheMarketService.getUserNicheMarkets(userId);
      
      return res.status(200).json(nicheMarkets);
    } catch (error) {
      console.error('Error fetching user niche markets:', error);
      return res.status(500).json({ 
        message: error.message || 'Error fetching user niche markets' 
      });
    }
  },
  
  /**
   * Update a niche market
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateNicheMarket(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;
      
      const nicheMarket = await NicheMarketService.updateNicheMarket(id, updates, userId);
      
      return res.status(200).json(nicheMarket);
    } catch (error) {
      console.error('Error updating niche market:', error);
      return res.status(error.message.includes('not found') ? 404 : 500).json({ 
        message: error.message || 'Error updating niche market' 
      });
    }
  },
  
  /**
   * Delete a niche market
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteNicheMarket(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      await NicheMarketService.deleteNicheMarket(id, userId);
      
      return res.status(200).json({ message: 'Niche market deleted successfully' });
    } catch (error) {
      console.error('Error deleting niche market:', error);
      return res.status(error.message.includes('not found') ? 404 : 500).json({ 
        message: error.message || 'Error deleting niche market' 
      });
    }
  },
  
  /**
   * Generate niche market suggestion
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async generateNicheSuggestion(req, res) {
    try {
      const { input } = req.body;
      
      if (!input) {
        return res.status(400).json({ message: 'Input description is required' });
      }
      
      const suggestion = await NicheMarketService.generateNicheSuggestion(input);
      
      return res.status(200).json(suggestion);
    } catch (error) {
      console.error('Error generating niche suggestion:', error);
      return res.status(500).json({ 
        message: error.message || 'Error generating niche suggestion' 
      });
    }
  },
  
  /**
   * Find similar niches
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async findSimilarNiches(req, res) {
    try {
      const { id } = req.params;
      
      const similarNiches = await NicheMarketService.findSimilarNiches(id);
      
      return res.status(200).json(similarNiches);
    } catch (error) {
      console.error('Error finding similar niches:', error);
      return res.status(error.message.includes('not found') ? 404 : 500).json({ 
        message: error.message || 'Error finding similar niches' 
      });
    }
  },
  
  /**
   * Get public niche markets
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getPublicNicheMarkets(req, res) {
    try {
      const filters = req.query;
      
      const publicNiches = await NicheMarketService.getPublicNicheMarkets(filters);
      
      return res.status(200).json(publicNiches);
    } catch (error) {
      console.error('Error fetching public niche markets:', error);
      return res.status(500).json({ 
        message: error.message || 'Error fetching public niche markets' 
      });
    }
  }
};

module.exports = nicheMarketController;