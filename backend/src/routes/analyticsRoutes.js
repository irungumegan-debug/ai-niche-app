const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { check } = require('express-validator');
const auth = require('../middleware/auth');
const checkSubscription = require('../middleware/checkSubscription');

/**
 * @route   POST /api/analytics/content/:contentId/view
 * @desc    Track a content view event
 * @access  Public (no auth required for view tracking)
 */
router.post('/content/:contentId/view', [
  check('contentId', 'Content ID is required').isMongoId()
], analyticsController.trackContentView);

/**
 * @route   POST /api/analytics/content/:contentId/engagement
 * @desc    Track a content engagement event (like, share, comment)
 * @access  Private
 */
router.post('/content/:contentId/engagement', [
  auth,
  check('contentId', 'Content ID is required').isMongoId(),
  check('engagementType', 'Engagement type is required').isIn(['like', 'share', 'comment'])
], analyticsController.trackContentEngagement);

/**
 * @route   POST /api/analytics/content/:contentId/conversion
 * @desc    Track a conversion event
 * @access  Private
 */
router.post('/content/:contentId/conversion', [
  auth,
  check('contentId', 'Content ID is required').isMongoId(),
  check('conversionType', 'Conversion type is required').notEmpty()
], analyticsController.trackConversion);

/**
 * @route   GET /api/analytics/content/:contentId/performance
 * @desc    Get content performance metrics
 * @access  Private
 */
router.get('/content/:contentId/performance', [
  auth,
  check('contentId', 'Content ID is required').isMongoId()
], analyticsController.getContentPerformance);

/**
 * @route   GET /api/analytics/user/content/performance
 * @desc    Get user content performance metrics
 * @access  Private
 */
router.get('/user/content/performance', auth, analyticsController.getUserContentPerformance);

/**
 * @route   GET /api/analytics/dashboard
 * @desc    Get dashboard analytics
 * @access  Private (requires subscription for detailed analytics)
 */
router.get('/dashboard', [
  auth,
  checkSubscription(['basic', 'premium', 'enterprise'])
], analyticsController.getDashboardAnalytics);

module.exports = router;