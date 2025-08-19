const express = require('express');
const router = express.Router();
const seoController = require('../controllers/seoController');
const { authenticate } = require('../middleware/auth');

/**
 * SEO optimization and competitor analysis routes
 * All routes require authentication
 */
router.use(authenticate);

// Content analysis and optimization
router.post('/analyze', seoController.analyzeContent);
router.post('/optimize', seoController.optimizeContent);

// Keyword and competitor analysis
router.get('/keywords/:niche', seoController.getTrendingKeywords);
router.get('/competitors/:keyword', seoController.analyzeCompetitors);
router.get('/serp/:keyword', seoController.getSERPInsights);

module.exports = router;