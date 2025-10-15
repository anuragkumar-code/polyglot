const jwt = require('jsonwebtoken');
const { ApiKey } = require('../models');
const config = require('../config/app');
const { errorResponse } = require('../utils/response');

async function authenticateApiKey(req, res, next) {
  try {
    const apiKey = req.headers['x-api-key'];
    
    if (!apiKey) {
      return errorResponse(res, 'API key required', 401);
    }

    const keyHash = require('crypto')
      .createHash('sha256')
      .update(apiKey)
      .digest('hex');

    const key = await ApiKey.findOne({
      where: { keyHash, isActive: true },
      include: ['user']
    });

    if (!key) {
      return errorResponse(res, 'Invalid API key', 401);
    }

    if (key.expiresAt && new Date() > key.expiresAt) {
      return errorResponse(res, 'API key expired', 401);
    }

    // Update last used
    key.lastUsedAt = new Date();
    await key.save();

    req.apiKey = key;
    req.user = key.user;
    next();
  } catch (error) {
    return errorResponse(res, 'Authentication failed', 401);
  }
}

function authenticateJWT(req, res, next) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return errorResponse(res, 'Token required', 401);
    }

    const decoded = jwt.verify(token, config.jwt.secret);
    req.user = decoded;
    next();
  } catch (error) {
    return errorResponse(res, 'Invalid token', 401);
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    if (!roles.includes(req.user.role)) {
      return errorResponse(res, 'Forbidden', 403);
    }

    next();
  };
}

function checkScope(...requiredScopes) {
  return (req, res, next) => {
    if (!req.apiKey) {
      return errorResponse(res, 'API key required', 401);
    }

    const hasScope = requiredScopes.some(scope => 
      req.apiKey.scopes.includes(scope)
    );

    if (!hasScope) {
      return errorResponse(res, 'Insufficient permissions', 403);
    }

    next();
  };
}

module.exports = {
  authenticateApiKey,
  authenticateJWT,
  authorize,
  checkScope
};