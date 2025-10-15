const { TranslationKey, Translation, Locale, TranslationUsage } = require('../../shared/models');
const cacheManager = require('../../infrastructure/cache/cacheManager');
const logger = require('../../shared/utils/logger');
const { Op } = require('sequelize');

class TranslationService {
  async getTranslation(key, locale, useFallback = true, apiKey = null) {
    try {
      // Check cache first
      const cached = await cacheManager.get(locale, key);
      if (cached) {
        this.trackUsage(key, locale, apiKey);
        return cached;
      }

      // Find translation key
      const translationKey = await TranslationKey.findOne({
        where: { slug: key, isActive: true }
      });

      if (!translationKey) {
        return null;
      }

      // Find translation
      let translation = await Translation.findOne({
        where: {
          keyId: translationKey.id,
          locale,
          status: 'approved',
          isCurrent: true
        }
      });

      // Fallback logic
      if (!translation && useFallback) {
        const localeData = await Locale.findByPk(locale);
        if (localeData?.fallbackLocale) {
          translation = await Translation.findOne({
            where: {
              keyId: translationKey.id,
              locale: localeData.fallbackLocale,
              status: 'approved',
              isCurrent: true
            }
          });
        }
      }

      if (!translation) {
        return null;
      }

      const result = {
        key: translationKey.slug,
        value: translation.value,
        locale: translation.locale,
        variables: translation.variables,
        pluralizedValues: translation.pluralizedValues
      };

      // Cache the result
      await cacheManager.set(locale, key, result);
      
      // Track usage
      this.trackUsage(key, locale, apiKey);

      return result;
    } catch (error) {
      logger.error('Get translation error:', error);
      throw error;
    }
  }

  async getBulkTranslations(keys, locale, useFallback = true, apiKey = null) {
    try {
      // Check cache for all keys
      const cachedTranslations = await cacheManager.getMulti(locale, keys);
      const uncachedKeys = keys.filter(key => !cachedTranslations[key]);

      if (uncachedKeys.length === 0) {
        return cachedTranslations;
      }

      // Fetch uncached translations from DB
      const translationKeys = await TranslationKey.findAll({
        where: {
          slug: { [Op.in]: uncachedKeys },
          isActive: true
        },
        include: [{
          model: Translation,
          as: 'translations',
          where: {
            locale,
            status: 'approved',
            isCurrent: true
          },
          required: false
        }]
      });

      const newTranslations = {};
      
      for (const tk of translationKeys) {
        if (tk.translations.length > 0) {
          const translation = tk.translations[0];
          newTranslations[tk.slug] = {
            key: tk.slug,
            value: translation.value,
            locale: translation.locale,
            variables: translation.variables,
            pluralizedValues: translation.pluralizedValues
          };
        }
      }

      // Cache new translations
      if (Object.keys(newTranslations).length > 0) {
        await cacheManager.setMulti(locale, newTranslations);
      }

      // Track usage
      keys.forEach(key => this.trackUsage(key, locale, apiKey));

      return { ...cachedTranslations, ...newTranslations };
    } catch (error) {
      logger.error('Get bulk translations error:', error);
      throw error;
    }
  }

  async getAvailableKeys(locale, filters = {}) {
    const where = { isActive: true };
    
    if (filters.category) {
      where.category = filters.category;
    }
    
    if (filters.search) {
      where[Op.or] = [
        { key: { [Op.iLike]: `%${filters.search}%` } },
        { description: { [Op.iLike]: `%${filters.search}%` } }
      ];
    }

    const keys = await TranslationKey.findAll({
      where,
      include: [{
        model: Translation,
        as: 'translations',
        where: { locale, status: 'approved', isCurrent: true },
        required: true,
        attributes: ['value', 'variables']
      }],
      attributes: ['slug', 'context', 'description', 'category']
    });

    return keys.map(key => ({
      key: key.slug,
      description: key.description,
      category: key.category,
      hasTranslation: key.translations.length > 0
    }));
  }

  async getActiveLocales() {
    return await Locale.findAll({
      where: { isActive: true },
      attributes: ['code', 'name', 'nativeName', 'direction']
    });
  }

  async trackUsage(key, locale, apiKey) {
    try {
      if (!apiKey) return;

      const translationKey = await TranslationKey.findOne({
        where: { slug: key }
      });

      if (!translationKey) return;

      const today = new Date().toISOString().split('T')[0];
      
      await TranslationUsage.findOrCreate({
        where: {
          keyId: translationKey.id,
          locale,
          apiKeyId: apiKey.id,
          date: today
        },
        defaults: {
          hitCount: 1
        }
      }).then(([usage, created]) => {
        if (!created) {
          usage.hitCount += 1;
          usage.save();
        }
      });
    } catch (error) {
      logger.error('Track usage error:', error);
    }
  }
}

module.exports = new TranslationService();