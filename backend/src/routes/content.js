const express = require('express');
const router = express.Router();
const contentController = require('../controllers/contentController');
const { authenticate } = require('../middleware/auth');

/**
 * Content routes for generating and managing content
 */

// Apply authentication middleware to all routes
router.use(authenticate);

// Generate content
router.post('/generate', contentController.generateContent);

// Get content by ID
router.get('/:id', contentController.getContentById);

// Get all user content with filtering
router.get('/', contentController.getUserContent);

// Update content
router.put('/:id', contentController.updateContent);

// Delete content
router.delete('/:id', contentController.deleteContent);

// Publish content to external platforms
router.post('/:id/publish', contentController.publishContent);

module.exports = router;