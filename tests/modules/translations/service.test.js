const { TranslationKey, Translation, Locale } = require('../../../src/shared/models');
const translationService = require('../../../src/modules/translation/service');
const cacheManager = require('../../../src/infrastructure/cache/cacheManager');

jest.mock('../../../src/infrastructure/cache/cacheManager');

describe('Translation Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getTranslation', () => {
    it('should return cached translation if available', async () => {
      const mockTranslation = {
        key: 'login',
        value: 'Anmelden',
        locale: 'de'
      };

      cacheManager.get.mockResolvedValue(mockTranslation);

      const result = await translationService.getTranslation('login', 'de');

      expect(result).toEqual(mockTranslation);
      expect(cacheManager.get).toHaveBeenCalledWith('de', 'login');
    });

    it('should fetch from database if not cached', async () => {
      cacheManager.get.mockResolvedValue(null);

      // Mock database queries
      const mockKey = { id: 1, slug: 'login', isActive: true };
      const mockTranslation = {
        value: 'Anmelden',
        locale: 'de',
        variables: null,
        pluralizedValues: null
      };

      TranslationKey.findOne = jest.fn().mockResolvedValue(mockKey);
      Translation.findOne = jest.fn().mockResolvedValue(mockTranslation);

      const result = await translationService.getTranslation('login', 'de');

      expect(result.value).toBe('Anmelden');
      expect(cacheManager.set).toHaveBeenCalled();
    });

    it('should use fallback locale if translation not found', async () => {
      cacheManager.get.mockResolvedValue(null);

      const mockKey = { id: 1, slug: 'new_key', isActive: true };
      TranslationKey.findOne = jest.fn().mockResolvedValue(mockKey);
      
      Translation.findOne = jest.fn()
        .mockResolvedValueOnce(null) // No translation for 'de'
        .mockResolvedValueOnce({ value: 'Login', locale: 'en' }); // Fallback to 'en'

      Locale.findByPk = jest.fn().mockResolvedValue({ fallbackLocale: 'en' });

      const result = await translationService.getTranslation('new_key', 'de', true);

      expect(result.value).toBe('Login');
      expect(result.locale).toBe('en');
    });

    it('should return null if translation not found and no fallback', async () => {
      cacheManager.get.mockResolvedValue(null);
      TranslationKey.findOne = jest.fn().mockResolvedValue(null);

      const result = await translationService.getTranslation('nonexistent', 'de');

      expect(result).toBeNull();
    });
  });

  describe('getBulkTranslations', () => {
    it('should return mix of cached and database translations', async () => {
      const keys = ['login', 'logout', 'save'];
      
      // Mock cache returning only 'login'
      cacheManager.getMulti.mockResolvedValue({
        login: { key: 'login', value: 'Anmelden' }
      });

      // Mock database returning 'logout' and 'save'
      const mockKeys = [
        { 
          id: 2, 
          slug: 'logout', 
          translations: [{ value: 'Abmelden', locale: 'de' }] 
        },
        { 
          id: 3, 
          slug: 'save', 
          translations: [{ value: 'Speichern', locale: 'de' }] 
        }
      ];

      TranslationKey.findAll = jest.fn().mockResolvedValue(mockKeys);

      const result = await translationService.getBulkTranslations(keys, 'de');

      expect(result.login.value).toBe('Anmelden');
      expect(result.logout.value).toBe('Abmelden');
      expect(result.save.value).toBe('Speichern');
      expect(cacheManager.setMulti).toHaveBeenCalled();
    });
  });
});