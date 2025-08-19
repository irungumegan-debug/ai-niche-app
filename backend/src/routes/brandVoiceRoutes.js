const express = require('express');
const router = express.Router();
const brandVoiceController = require('../controllers/brandVoiceController');
const auth = require('../middleware/auth');
const checkSubscription = require('../middleware/checkSubscription');

// All routes require authentication
router.use(auth);

// Get brand voice settings
router.get('/settings', brandVoiceController.getBrandVoiceSettings);

// Update brand voice settings
router.put('/settings', brandVoiceController.updateBrandVoiceSettings);

// Sample content management
router.post('/samples', brandVoiceController.addSampleContent);
router.get('/samples', brandVoiceController.getSampleContent);
router.delete('/samples/:sampleId', brandVoiceController.deleteSampleContent);

// Training and generation - require subscription check
router.post('/train', checkSubscription, brandVoiceController.trainBrandVoice);
router.get('/training-status', brandVoiceController.getTrainingStatus);
router.post('/generate', checkSubscription, brandVoiceController.generateWithBrandVoice);

// Analysis
router.get('/analyze', brandVoiceController.analyzeBrandVoice);

module.exports = router;