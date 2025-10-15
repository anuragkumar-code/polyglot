const service = require('./service');
const { successResponse, errorResponse } = require('../../shared/utils/response');

class AdminController {
  async createKey(req, res, next) {
    try {
      const key = await service.createTranslationKey(req.validatedBody, req.user.id);
      return successResponse(res, key, 'Key created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async listKeys(req, res, next) {
    try {
      const { page = 1, limit = 50, category, search } = req.query;
      const keys = await service.listTranslationKeys({ page, limit, category, search });
      return successResponse(res, keys);
    } catch (error) {
      next(error);
    }
  }

  async updateKey(req, res, next) {
    try {
      const key = await service.updateTranslationKey(req.params.id, req.validatedBody);
      return successResponse(res, key, 'Key updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteKey(req, res, next) {
    try {
      await service.deleteTranslationKey(req.params.id);
      return successResponse(res, null, 'Key deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async createTranslation(req, res, next) {
    try {
      const translation = await service.createTranslation(req.validatedBody, req.user.id);
      return successResponse(res, translation, 'Translation created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async updateTranslation(req, res, next) {
    try {
      const translation = await service.updateTranslation(
        req.params.id,
        req.validatedBody,
        req.user.id
      );
      return successResponse(res, translation, 'Translation updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async approveTranslation(req, res, next) {
    try {
      const translation = await service.approveTranslation(req.params.id, req.user.id);
      return successResponse(res, translation, 'Translation approved successfully');
    } catch (error) {
      next(error);
    }
  }

  async rejectTranslation(req, res, next) {
    try {
      await service.rejectTranslation(req.params.id, req.validatedBody.reason);
      return successResponse(res, null, 'Translation rejected successfully');
    } catch (error) {
      next(error);
    }
  }

  async getPendingTranslations(req, res, next) {
    try {
      const { page = 1, limit = 50 } = req.query;
      const translations = await service.getPendingTranslations({ page, limit });
      return successResponse(res, translations);
    } catch (error) {
      next(error);
    }
  }

  async createApiKey(req, res, next) {
    try {
      const result = await service.createApiKey(req.validatedBody, req.user.id);
      return successResponse(res, result, 'API key created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async listApiKeys(req, res, next) {
    try {
      const { page = 1, limit = 50 } = req.query;
      const apiKeys = await service.listApiKeys({ page, limit });
      return successResponse(res, apiKeys);
    } catch (error) {
      next(error);
    }
  }

  async revokeApiKey(req, res, next) {
    try {
      await service.revokeApiKey(req.params.id);
      return successResponse(res, null, 'API key revoked successfully');
    } catch (error) {
      next(error);
    }
  }

  async getUsageAnalytics(req, res, next) {
    try {
      const { startDate, endDate, locale } = req.query;
      const analytics = await service.getUsageAnalytics({ startDate, endDate, locale });
      return successResponse(res, analytics);
    } catch (error) {
      next(error);
    }
  }

  async getPopularTranslations(req, res, next) {
    try {
      const { limit = 20, locale } = req.query;
      const popular = await service.getPopularTranslations({ limit, locale });
      return successResponse(res, popular);
    } catch (error) {
      next(error);
    }
  }

  async flushCache(req, res, next) {
    try {
      await service.flushCache();
      return successResponse(res, null, 'Cache flushed successfully');
    } catch (error) {
      next(error);
    }
  }

  async invalidateCache(req, res, next) {
    try {
      await service.invalidateCache(req.validatedBody);
      return successResponse(res, null, 'Cache invalidated successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AdminController();