#!/usr/bin/env node

/**
 * Cache warming script - preloads popular translations into Redis
 */

const { TranslationKey, Translation, TranslationUsage } = require('../src/shared/models');
const cacheManager = require('../src/infrastructure/cache/cacheManager');
const { sequelize } = require('../src/shared/models');
const logger = require('../src/shared/utils/logger');

async function warmCache() {
  try {
    logger.info('Starting cache warming...');

    // Get top 1000 most used translations
    const popular = await TranslationUsage.findAll({
      attributes: [
        'keyId',
        'locale',
        [sequelize.fn('SUM', sequelize.col('hit_count')), 'totalHits']
      ],
      group: ['keyId', 'locale'],
      order: [[sequelize.literal('totalHits'), 'DESC']],
      limit: 1000,
      include: [{
        model: TranslationKey,
        required: true,
        include: [{
          model: Translation,
          as: 'translations',
          required: true,
          where: { status: 'approved', isCurrent: true }
        }]
      }]
    });

    let cached = 0;
    for (const item of popular) {
      const key = item.TranslationKey;
      const translation = key.translations.find(t => t.locale === item.locale);

      if (translation) {
        await cacheManager.set(item.locale, key.slug, {
          key: key.slug,
          value: translation.value,
          locale: translation.locale,
          variables: translation.variables,
          pluralizedValues: translation.pluralizedValues
        });
        cached++;
      }
    }

    logger.info(`Cache warming complete. Cached ${cached} translations.`);
    process.exit(0);
  } catch (error) {
    logger.error('Cache warming failed:', error);
    process.exit(1);
  }
}

warmCache();