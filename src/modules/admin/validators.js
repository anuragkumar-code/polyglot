const Joi = require('joi');

const createKey = Joi.object({
  key: Joi.string().required(),
  slug: Joi.string().optional(),
  context: Joi.string().allow('').optional(),
  description: Joi.string().allow('').optional(),
  category: Joi.string().optional()
});

const updateKey = Joi.object({
  key: Joi.string().optional(),
  context: Joi.string().allow('').optional(),
  description: Joi.string().allow('').optional(),
  category: Joi.string().optional(),
  isActive: Joi.boolean().optional()
});

const createTranslation = Joi.object({
  keyId: Joi.number().integer().required(),
  locale: Joi.string().min(2).max(10).required(),
  value: Joi.string().required(),
  pluralizedValues: Joi.object().optional(),
  variables: Joi.array().items(Joi.string()).optional(),
  autoApprove: Joi.boolean().optional()
});

const updateTranslation = Joi.object({
  value: Joi.string().required(),
  pluralizedValues: Joi.object().optional(),
  variables: Joi.array().items(Joi.string()).optional(),
  changeReason: Joi.string().optional()
});

const rejectTranslation = Joi.object({
  reason: Joi.string().required()
});

const createApiKey = Joi.object({
  name: Joi.string().required(),
  userId: Joi.number().integer().optional(),
  scopes: Joi.array().items(Joi.string().valid('read', 'write', 'admin')).optional(),
  rateLimit: Joi.number().integer().min(100).max(10000).optional(),
  expiresAt: Joi.date().optional()
});

const invalidateCache = Joi.object({
  locale: Joi.string().min(2).max(10).optional(),
  key: Joi.string().optional()
}).or('locale', 'key');

module.exports = {
  createKey,
  updateKey,
  createTranslation,
  updateTranslation,
  rejectTranslation,
  createApiKey,
  invalidateCache
};