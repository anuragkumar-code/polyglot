const service = require('./service');
const { successResponse, errorResponse } = require('../../shared/utils/response');

class AuthController {
  async register(req, res, next) {
    try {
      const result = await service.register(req.validatedBody);
      return successResponse(res, result, 'User registered successfully', 201);
    } catch (error) {
      if (error.message.includes('already exists')) {
        return errorResponse(res, error.message, 400);
      }
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const result = await service.login(req.validatedBody);
      return successResponse(res, result, 'Login successful');
    } catch (error) {
      if (error.message.includes('Invalid')) {
        return errorResponse(res, error.message, 401);
      }
      next(error);
    }
  }

  async refreshToken(req, res, next) {
    try {
      const token = await service.refreshToken(req.user.id);
      return successResponse(res, { token }, 'Token refreshed');
    } catch (error) {
      next(error);
    }
  }

  async getCurrentUser(req, res, next) {
    try {
      const user = await service.getUserById(req.user.id);
      return successResponse(res, user);
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const user = await service.updateProfile(req.user.id, req.validatedBody);
      return successResponse(res, user, 'Profile updated successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();