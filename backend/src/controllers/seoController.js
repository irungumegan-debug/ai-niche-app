const SEOService = require('../services/SEOService');

/**
 * Controller for SEO optimization and competitor analysis
 */
const seoController = {
  /**
   * Analyze content for SEO optimization
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async analyzeContent(req, res) {
    try {
      const { content, keyword, secondaryKeywords } = req.body;
      const userId = req.user.id;
      
      if (!content || !keyword) {
        return res.status(400).json({ message: 'Content and primary keyword are required' });
      }
      
      const analysis = await SEOService.analyzeContent(
        content,
        keyword,
        secondaryKeywords || [],
        userId
      );
      
      return res.status(200).json(analysis);
    } catch (error) {
      console.error('SEO analysis error:', error);
      return res.status(500).json({ 
        message: error.message || 'Error analyzing content for SEO' 
      });
    }
  },
  
  /**
   * Get trending keywords for a specific niche
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getTrendingKeywords(req, res) {
    try {
      const { niche } = req.params;
      const userId = req.user.id;
      
      if (!niche) {
        return res.status(400).json({ message: 'Niche is required' });
      }
      
      const keywords = await SEOService.getTrendingKeywords(niche, userId);
      
      return res.status(200).json(keywords);
    } catch (error) {
      console.error('Trending keywords error:', error);
      return res.status(500).json({ 
        message: error.message || 'Error fetching trending keywords' 
      });
    }
  },
  
  /**
   * Analyze competitors for a specific keyword or niche
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async analyzeCompetitors(req, res) {
    try {
      const { keyword } = req.params;
      const userId = req.user.id;
      
      if (!keyword) {
        return res.status(400).json({ message: 'Keyword is required' });
      }
      
      const competitors = await SEOService.analyzeCompetitors(keyword, userId);
      
      return res.status(200).json(competitors);
    } catch (error) {
      console.error('Competitor analysis error:', error);
      return res.status(500).json({ 
        message: error.message || 'Error analyzing competitors' 
      });
    }
  },
  
  /**
   * Get SERP insights for a specific keyword
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getSERPInsights(req, res) {
    try {
      const { keyword } = req.params;
      const userId = req.user.id;
      
      if (!keyword) {
        return res.status(400).json({ message: 'Keyword is required' });
      }
      
      const insights = await SEOService.getSERPInsights(keyword, userId);
      
      return res.status(200).json(insights);
    } catch (error) {
      console.error('SERP insights error:', error);
      return res.status(500).json({ 
        message: error.message || 'Error fetching SERP insights' 
      });
    }
  },
  
  /**
   * Optimize content based on SEO analysis
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async optimizeContent(req, res) {
    try {
      const { content, keyword, secondaryKeywords } = req.body;
      const userId = req.user.id;
      
      if (!content || !keyword) {
        return res.status(400).json({ message: 'Content and primary keyword are required' });
      }
      
      const optimizedContent = await SEOService.optimizeContent(
        content,
        keyword,
        secondaryKeywords || [],
        userId
      );
      
      return res.status(200).json(optimizedContent);
    } catch (error) {
      console.error('Content optimization error:', error);
      return res.status(500).json({ 
        message: error.message || 'Error optimizing content' 
      });
    }
  }
};

module.exports = seoController;