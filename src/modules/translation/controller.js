const service = require('./service');
const { successResponse, errorResponse } = require('../../shared/utils/response');

class TranslationController {
  async getSingle(req, res, next) {
    try {
      const { key, locale, fallback = 'true' } = req.query;
      
      const translation = await service.getTranslation(
        key,
        locale,
        fallback === 'true',
        req.apiKey
      );

      if (!translation) {
        return errorResponse(res, 'Translation not found', 404);
      }

      return successResponse(res, translation);
    } catch (error) {
      next(error);
    }
  }

  async getBulk(req, res, next) {
    try {
      const { locale, keys, fallback = true } = req.validatedBody;
      
      const translations = await service.getBulkTranslations(
        keys,
        locale,
        fallback,
        req.apiKey
      );

      return successResponse(res, translations);
    } catch (error) {
      next(error);
    }
  }

  async getAvailableKeys(req, res, next) {
    try {
      const { locale } = req.params;
      const { category, search } = req.query;
      
      const keys = await service.getAvailableKeys(locale, { category, search });
      
      return successResponse(res, keys);
    } catch (error) {
      next(error);
    }
  }

  async getLocales(req, res, next) {
    try {
      const locales = await service.getActiveLocales();
      return successResponse(res, locales);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TranslationController();