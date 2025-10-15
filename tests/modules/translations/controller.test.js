const request = require('supertest');
const app = require('../../../src/app');
const translationService = require('../../../src/modules/translation/service');

jest.mock('../../../src/modules/translation/service');
jest.mock('../../../src/shared/middleware/auth', () => ({
  authenticateApiKey: (req, res, next) => {
    req.apiKey = { id: 1, scopes: ['read'] };
    next();
  }
}));

describe('Translation Controller', () => {
  describe('GET /api/v1/translate', () => {
    it('should return translation for valid key and locale', async () => {
      const mockTranslation = {
        key: 'login',
        value: 'Anmelden',
        locale: 'de'
      };

      translationService.getTranslation.mockResolvedValue(mockTranslation);

      const response = await request(app)
        .get('/api/v1/translate')
        .query({ key: 'login', locale: 'de' })
        .set('X-API-Key', 'test-key');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.value).toBe('Anmelden');
    });

    it('should return 404 if translation not found', async () => {
      translationService.getTranslation.mockResolvedValue(null);

      const response = await request(app)
        .get('/api/v1/translate')
        .query({ key: 'nonexistent', locale: 'de' })
        .set('X-API-Key', 'test-key');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 for invalid query parameters', async () => {
      const response = await request(app)
        .get('/api/v1/translate')
        .query({ locale: 'de' }) // Missing 'key'
        .set('X-API-Key', 'test-key');

      expect(response.status).toBe(400);
    });
  });

  describe('POST /api/v1/translate/bulk', () => {
    it('should return multiple translations', async () => {
      const mockTranslations = {
        login: { key: 'login', value: 'Anmelden' },
        logout: { key: 'logout', value: 'Abmelden' }
      };

      translationService.getBulkTranslations.mockResolvedValue(mockTranslations);

      const response = await request(app)
        .post('/api/v1/translate/bulk')
        .set('X-API-Key', 'test-key')
        .send({
          keys: ['login', 'logout'],
          locale: 'de'
        });

      expect(response.status).toBe(200);
      expect(response.body.data.login.value).toBe('Anmelden');
      expect(response.body.data.logout.value).toBe('Abmelden');
    });
  });
});