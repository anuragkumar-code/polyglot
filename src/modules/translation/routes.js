const express = require('express');
const router = express.Router();
const controller = require('./controller');
const { authenticateApiKey } = require('../../shared/middleware/auth');
const { apiKeyRateLimiter, createRateLimiter } = require('../../shared/middleware/rateLimiter');
const validate = require('../../shared/middleware/validator');
const validators = require('./validators');

// Public endpoints with API key
router.get(
  '/',
  authenticateApiKey,
  apiKeyRateLimiter,
  validate(validators.getSingleTranslation),
  controller.getSingle
);

router.post(
  '/bulk',
  authenticateApiKey,
  apiKeyRateLimiter,
  validate(validators.getBulkTranslations),
  controller.getBulk
);

router.get(
  '/locale/:locale/available',
  authenticateApiKey,
  createRateLimiter({ max: 100 }),
  controller.getAvailableKeys
);

router.get(
  '/locales',
  authenticateApiKey,
  createRateLimiter({ max: 100 }),
  controller.getLocales
);

module.exports = router;