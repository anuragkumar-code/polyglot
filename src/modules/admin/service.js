const { 
  TranslationKey, 
  Translation, 
  ApiKey, 
  User,
  TranslationHistory,
  TranslationUsage 
} = require('../../shared/models');
const cacheManager = require('../../infrastructure/cache/cacheManager');
const slugify = require('../../shared/utils/slugify');
const { Op } = require('sequelize');
const logger = require('../../shared/utils/logger');

class AdminService {
  async createTranslationKey(data, userId) {
    const slug = data.slug || slugify(data.key);
    
    const existing = await TranslationKey.findOne({ where: { slug } });
    if (existing) {
      throw new Error('Translation key already exists');
    }

    return await TranslationKey.create({
      ...data,
      slug,
      createdBy: userId
    });
  }

  async listTranslationKeys(options) {
    const { page, limit, category, search } = options;
    const offset = (page - 1) * limit;
    const where = {};

    if (category) where.category = category;
    if (search) {
      where[Op.or] = [
        { key: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const { count, rows } = await TranslationKey.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
      include: [{
        model: Translation,
        as: 'translations',
        attributes: ['locale', 'status'],
        where: { isCurrent: true },
        required: false
      }]
    });

    return {
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(count / limit),
      data: rows
    };
  }

  async updateTranslationKey(id, data) {
    const key = await TranslationKey.findByPk(id);
    if (!key) throw new Error('Translation key not found');

    if (data.key && data.key !== key.key) {
      data.slug = slugify(data.key);
    }

    await key.update(data);
    
    // Invalidate cache for this key
    await cacheManager.invalidatePattern(`*:${key.slug}`);
    
    return key;
  }

  async deleteTranslationKey(id) {
    const key = await TranslationKey.findByPk(id);
    if (!key) throw new Error('Translation key not found');

    await cacheManager.invalidatePattern(`*:${key.slug}`);
    await key.destroy();
  }

  async createTranslation(data, userId) {
    const { keyId, locale, value, pluralizedValues, variables, autoApprove } = data;

    const key = await TranslationKey.findByPk(keyId);
    if (!key) throw new Error('Translation key not found');

    // Check if translation already exists
    const existing = await Translation.findOne({
      where: { keyId, locale, isCurrent: true }
    });

    if (existing) {
      throw new Error('Translation already exists for this locale');
    }

    const translation = await Translation.create({
      keyId,
      locale,
      value,
      pluralizedValues,
      variables,
      authorId: userId,
      status: autoApprove ? 'approved' : 'pending',
      source: 'manual'
    });

    if (autoApprove) {
      await cacheManager.invalidate(locale, key.slug);
    }

    return translation;
  }

  async updateTranslation(id, data, userId) {
    const translation = await Translation.findByPk(id, {
      include: [{ model: TranslationKey, as: 'translationKey' }]
    });

    if (!translation) throw new Error('Translation not found');

    // Create history entry
    await TranslationHistory.create({
      translationId: id,
      oldValue: translation.value,
      newValue: data.value,
      changedBy: userId,
      changeReason: data.changeReason
    });

    // Update translation
    await translation.update({
      value: data.value,
      pluralizedValues: data.pluralizedValues,
      variables: data.variables,
      status: 'pending', // Requires re-approval
      version: translation.version + 1
    });

    // Invalidate cache
    await cacheManager.invalidate(translation.locale, translation.translationKey.slug);

    return translation;
  }

  async approveTranslation(id, userId) {
    const translation = await Translation.findByPk(id, {
      include: [{ model: TranslationKey, as: 'translationKey' }]
    });

    if (!translation) throw new Error('Translation not found');

    await translation.update({
      status: 'approved',
      approvedBy: userId,
      approvedAt: new Date()
    });

    // Invalidate cache to refresh with approved version
    await cacheManager.invalidate(translation.locale, translation.translationKey.slug);

    return translation;
  }

  async rejectTranslation(id, reason) {
    const translation = await Translation.findByPk(id);
    if (!translation) throw new Error('Translation not found');

    await translation.update({ status: 'rejected' });

    await TranslationHistory.create({
      translationId: id,
      oldValue: translation.value,
      newValue: null,
      changeReason: `Rejected: ${reason}`
    });
  }

  async getPendingTranslations(options) {
    const { page, limit } = options;
    const offset = (page - 1) * limit;

    const { count, rows } = await Translation.findAndCountAll({
      where: { status: 'pending' },
      limit,
      offset,
      order: [['createdAt', 'ASC']],
      include: [
        { model: TranslationKey, as: 'translationKey' },
        { model: User, as: 'author', attributes: ['id', 'name', 'email'] }
      ]
    });

    return {
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(count / limit),
      data: rows
    };
  }

  async createApiKey(data, userId) {
    const plainKey = ApiKey.generateKey();
    const keyHash = ApiKey.hashKey(plainKey);

    const apiKey = await ApiKey.create({
      keyHash,
      name: data.name,
      userId: data.userId || userId,
      scopes: data.scopes || ['read'],
      rateLimit: data.rateLimit || 1000,
      expiresAt: data.expiresAt
    });

    // Return the plain key only once
    return {
      id: apiKey.id,
      key: plainKey, // Only shown once!
      name: apiKey.name,
      scopes: apiKey.scopes,
      rateLimit: apiKey.rateLimit,
      expiresAt: apiKey.expiresAt,
      createdAt: apiKey.createdAt
    };
  }

  async listApiKeys(options) {
    const { page, limit } = options;
    const offset = (page - 1) * limit;

    const { count, rows } = await ApiKey.findAndCountAll({
      limit,
      offset,
      order: [['createdAt', 'DESC']],
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
      attributes: { exclude: ['keyHash'] }
    });

    return {
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(count / limit),
      data: rows
    };
  }

  async revokeApiKey(id) {
    const apiKey = await ApiKey.findByPk(id);
    if (!apiKey) throw new Error('API key not found');

    await apiKey.update({ isActive: false });
  }

  async getUsageAnalytics(options) {
    const { startDate, endDate, locale } = options;
    const where = {};

    if (startDate) where.date = { [Op.gte]: startDate };
    if (endDate) where.date = { ...where.date, [Op.lte]: endDate };
    if (locale) where.locale = locale;

    const usage = await TranslationUsage.findAll({
      where,
      attributes: [
        'date',
        'locale',
        [sequelize.fn('SUM', sequelize.col('hit_count')), 'totalHits']
      ],
      group: ['date', 'locale'],
      order: [['date', 'DESC']]
    });

    return usage;
  }

  async getPopularTranslations(options) {
    const { limit, locale } = options;
    const where = {};
    if (locale) where.locale = locale;

    const popular = await TranslationUsage.findAll({
      where,
      attributes: [
        'keyId',
        'locale',
        [sequelize.fn('SUM', sequelize.col('hit_count')), 'totalHits']
      ],
      group: ['keyId', 'locale'],
      order: [[sequelize.literal('totalHits'), 'DESC']],
      limit,
      include: [{
        model: TranslationKey,
        attributes: ['slug', 'key', 'description']
      }]
    });

    return popular;
  }

  async flushCache() {
    await cacheManager.flush();
    logger.info('Cache flushed by admin');
  }

  async invalidateCache(data) {
    const { locale, key } = data;
    
    if (key) {
      await cacheManager.invalidate(locale, key);
    } else if (locale) {
      await cacheManager.invalidatePattern(`${locale}:*`);
    }
    
    logger.info('Cache invalidated', { locale, key });
  }
}

module.exports = new AdminService();