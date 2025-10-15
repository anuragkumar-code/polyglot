const axios = require('axios');
const logger = require('../../shared/utils/logger');

class MachineTranslation {
  constructor() {
    this.deeplKey = process.env.DEEPL_API_KEY;
    this.googleKey = process.env.GOOGLE_TRANSLATE_KEY;
  }

  async translateWithDeepL(text, targetLocale, sourceLocale = 'en') {
    if (!this.deeplKey) {
      throw new Error('DeepL API key not configured');
    }

    try {
      const response = await axios.post(
        'https://api-free.deepl.com/v2/translate',
        null,
        {
          params: {
            auth_key: this.deeplKey,
            text,
            source_lang: sourceLocale.toUpperCase(),
            target_lang: targetLocale.toUpperCase()
          }
        }
      );

      return response.data.translations[0].text;
    } catch (error) {
      logger.error('DeepL translation error:', error);
      throw error;
    }
  }

  async translateWithGoogle(text, targetLocale, sourceLocale = 'en') {
    if (!this.googleKey) {
      throw new Error('Google Translate API key not configured');
    }

    try {
      const response = await axios.post(
        'https://translation.googleapis.com/language/translate/v2',
        {
          q: text,
          source: sourceLocale,
          target: targetLocale,
          format: 'text'
        },
        {
          params: { key: this.googleKey }
        }
      );

      return response.data.data.translations[0].translatedText;
    } catch (error) {
      logger.error('Google Translate error:', error);
      throw error;
    }
  }

  async translate(text, targetLocale, sourceLocale = 'en', provider = 'deepl') {
    if (provider === 'deepl') {
      return this.translateWithDeepL(text, targetLocale, sourceLocale);
    } else if (provider === 'google') {
      return this.translateWithGoogle(text, targetLocale, sourceLocale);
    } else {
      throw new Error(`Unknown translation provider: ${provider}`);
    }
  }
}

module.exports = new MachineTranslation();