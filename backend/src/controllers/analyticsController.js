const analyticsService = require('../services/AnalyticsService');
const { validationResult } = require('express-validator');

/**
 * Controller for analytics-related endpoints
 */
const analyticsController = {
  /**
   * Track a content view event
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async trackContentView(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { contentId } = req.params;
      const userId = req.user ? req.user.id : null;
      const metadata = {
        userAgent: req.headers['user-agent'],
        referrer: req.headers.referer || req.headers.referrer,
        ip: req.ip,
        ...req.body.metadata
      };

      const result = await analyticsService.trackContentView(contentId, userId, metadata);
      res.status(200).json(result);
    } catch (error) {
      console.error('Error tracking content view:', error);
      res.status(500).json({ message: 'Server error tracking content view' });
    }
  },

  /**
   * Track a content engagement event
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async trackContentEngagement(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { contentId } = req.params;
      const { engagementType } = req.body;
      const userId = req.user.id; // User must be authenticated for engagement
      const metadata = req.body.metadata || {};

      const result = await analyticsService.trackContentEngagement(
        contentId, 
        userId, 
        engagementType, 
        metadata
      );
      
      res.status(200).json(result);
    } catch (error) {
      console.error('Error tracking content engagement:', error);
      res.status(500).json({ message: 'Server error tracking content engagement' });
    }
  },

  /**
   * Track a conversion event
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async trackConversion(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { contentId } = req.params;
      const { conversionType, metadata } = req.body;
      const userId = req.user.id; // User must be authenticated for conversion tracking

      const result = await analyticsService.trackConversion(
        contentId, 
        userId, 
        conversionType, 
        metadata || {}
      );
      
      res.status(200).json(result);
    } catch (error) {
      console.error('Error tracking conversion:', error);
      res.status(500).json({ message: 'Server error tracking conversion' });
    }
  },

  /**
   * Get content performance metrics
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getContentPerformance(req, res) {
    try {
      const { contentId } = req.params;
      const { startDate, endDate } = req.query;

      const result = await analyticsService.getContentPerformance(contentId, {
        startDate,
        endDate
      });
      
      res.status(200).json(result);
    } catch (error) {
      console.error('Error getting content performance:', error);
      res.status(500).json({ message: 'Server error getting content performance' });
    }
  },

  /**
   * Get user content performance metrics
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getUserContentPerformance(req, res) {
    try {
      const userId = req.user.id;
      const { startDate, endDate, limit, skip } = req.query;

      const result = await analyticsService.getUserContentPerformance(userId, {
        startDate,
        endDate,
        limit: limit ? parseInt(limit) : 10,
        skip: skip ? parseInt(skip) : 0
      });
      
      res.status(200).json(result);
    } catch (error) {
      console.error('Error getting user content performance:', error);
      res.status(500).json({ message: 'Server error getting user content performance' });
    }
  },

  /**
   * Get dashboard analytics
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getDashboardAnalytics(req, res) {
    try {
      const userId = req.user.id;
      const { startDate, endDate } = req.query;

      const result = await analyticsService.getDashboardAnalytics(userId, {
        startDate,
        endDate
      });
      
      res.status(200).json(result);
    } catch (error) {
      console.error('Error getting dashboard analytics:', error);
      res.status(500).json({ message: 'Server error getting dashboard analytics' });
    }
  }
};

module.exports = analyticsController;