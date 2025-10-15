const Joi = require('joi');

const getSingleTranslation = Joi.object({
  key: Joi.string().required(),
  locale: Joi.string().min(2).max(10).required(),
  fallback: Joi.string().valid('true', 'false').optional()
});

const getBulkTranslations = Joi.object({
  keys: Joi.array().items(Joi.string()).min(1).max(100).required(),
  locale: Joi.string().min(2).max(10).required(),
  fallback: Joi.boolean().optional()
});

module.exports = {
  getSingleTranslation,
  getBulkTranslations
};