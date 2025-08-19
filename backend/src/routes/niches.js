const express = require('express');
const router = express.Router();
const nicheMarketController = require('../controllers/nicheMarketController');
const { authenticate } = require('../middleware/auth');

/**
 * Niche market routes
 */

// Public routes
router.get('/public', nicheMarketController.getPublicNicheMarkets);

// Protected routes
router.use(authenticate);

// Create niche market
router.post('/', nicheMarketController.createNicheMarket);

// Get user's niche markets
router.get('/', nicheMarketController.getUserNicheMarkets);

// Get niche market by ID
router.get('/:id', nicheMarketController.getNicheMarketById);

// Update niche market
router.put('/:id', nicheMarketController.updateNicheMarket);

// Delete niche market
router.delete('/:id', nicheMarketController.deleteNicheMarket);

// Generate niche market suggestion
router.post('/generate-suggestion', nicheMarketController.generateNicheSuggestion);

// Find similar niches
router.get('/:id/similar', nicheMarketController.findSimilarNiches);

module.exports = router;