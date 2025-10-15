const express = require('express');
const router = express.Router();
const controller = require('./controller');
const { authenticateJWT, authorize } = require('../../shared/middleware/auth');
const validate = require('../../shared/middleware/validator');
const validators = require('./validators');

// All admin routes require JWT authentication
router.use(authenticateJWT);

// Key management
router.post(
  '/keys',
  authorize('admin', 'contributor'),
  validate(validators.createKey),
  controller.createKey
);

router.get(
  '/keys',
  authorize('admin', 'contributor'),
  controller.listKeys
);

router.put(
  '/keys/:id',
  authorize('admin'),
  validate(validators.updateKey),
  controller.updateKey
);

router.delete(
  '/keys/:id',
  authorize('admin'),
  controller.deleteKey
);

// Translation management
router.post(
  '/translations',
  authorize('admin', 'contributor'),
  validate(validators.createTranslation),
  controller.createTranslation
);

router.put(
  '/translations/:id',
  authorize('admin', 'contributor'),
  validate(validators.updateTranslation),
  controller.updateTranslation
);

router.post(
  '/translations/:id/approve',
  authorize('admin'),
  controller.approveTranslation
);

router.post(
  '/translations/:id/reject',
  authorize('admin'),
  validate(validators.rejectTranslation),
  controller.rejectTranslation
);

router.get(
  '/translations/pending',
  authorize('admin'),
  controller.getPendingTranslations
);

// API Key management
router.post(
  '/api-keys',
  authorize('admin'),
  validate(validators.createApiKey),
  controller.createApiKey
);

router.get(
  '/api-keys',
  authorize('admin'),
  controller.listApiKeys
);

router.delete(
  '/api-keys/:id',
  authorize('admin'),
  controller.revokeApiKey
);

// Analytics
router.get(
  '/analytics/usage',
  authorize('admin'),
  controller.getUsageAnalytics
);

router.get(
  '/analytics/popular',
  authorize('admin'),
  controller.getPopularTranslations
);

// Cache management
router.post(
  '/cache/flush',
  authorize('admin'),
  controller.flushCache
);

router.post(
  '/cache/invalidate',
  authorize('admin'),
  validate(validators.invalidateCache),
  controller.invalidateCache
);

module.exports = router;