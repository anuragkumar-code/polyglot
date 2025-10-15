const Joi = require('joi');

const register = Joi.object({
  email: Joi.string().email().required(),
  name: Joi.string().min(2).max(255).required(),
  password: Joi.string().min(8).required(),
  role: Joi.string().valid('admin', 'contributor', 'viewer').optional()
});

const login = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const updateProfile = Joi.object({
  name: Joi.string().min(2).max(255).optional()
});

module.exports = {
  register,
  login,
  updateProfile
};