'use strict';
const bcrypt = require('bcrypt');
const crypto = require('crypto');

module.exports = {
  async up(queryInterface, Sequelize) {
    // Insert admin user
    await queryInterface.bulkInsert('users', [{
      email: 'admin@polyglotdb.com',
      name: 'Admin User',
      password_hash: await bcrypt.hash('admin123', 10),
      role: 'admin',
      is_active: true,
      created_at: new Date(),
      updated_at: new Date()
    }]);

    // Insert locales
    await queryInterface.bulkInsert('locales', [
      { code: 'en', name: 'English', native_name: 'English', direction: 'ltr', is_active: true, created_at: new Date(), updated_at: new Date() },
      { code: 'de', name: 'German', native_name: 'Deutsch', direction: 'ltr', is_active: true, fallback_locale: 'en', created_at: new Date(), updated_at: new Date() },
      { code: 'fr', name: 'French', native_name: 'Français', direction: 'ltr', is_active: true, fallback_locale: 'en', created_at: new Date(), updated_at: new Date() },
      { code: 'es', name: 'Spanish', native_name: 'Español', direction: 'ltr', is_active: true, fallback_locale: 'en', created_at: new Date(), updated_at: new Date() },
      { code: 'pt', name: 'Portuguese', native_name: 'Português', direction: 'ltr', is_active: true, fallback_locale: 'en', created_at: new Date(), updated_at: new Date() },
      { code: 'ar', name: 'Arabic', native_name: 'العربية', direction: 'rtl', is_active: true, fallback_locale: 'en', created_at: new Date(), updated_at: new Date() }
    ]);

    // Insert sample translation keys
    const keyData = [
      { key: 'login', slug: 'login', category: 'auth', description: 'Login button label' },
      { key: 'logout', slug: 'logout', category: 'auth', description: 'Logout button label' },
      { key: 'email', slug: 'email', category: 'forms', description: 'Email input label' },
      { key: 'password', slug: 'password', category: 'forms', description: 'Password input label' },
      { key: 'save', slug: 'save', category: 'actions', description: 'Save button label' },
      { key: 'cancel', slug: 'cancel', category: 'actions', description: 'Cancel button label' },
      { key: 'welcome', slug: 'welcome', category: 'ui', description: 'Welcome message' },
      { key: 'error.generic', slug: 'error.generic', category: 'errors', description: 'Generic error message' }
    ];

    await queryInterface.bulkInsert('translation_keys', 
      keyData.map(k => ({
        ...k,
        is_active: true,
        created_by: 1,
        created_at: new Date(),
        updated_at: new Date()
      }))
    );

    // Insert sample translations
    const translations = [
      // English
      { key_id: 1, locale: 'en', value: 'Login', status: 'approved' },
      { key_id: 2, locale: 'en', value: 'Logout', status: 'approved' },
      { key_id: 3, locale: 'en', value: 'Email', status: 'approved' },
      { key_id: 4, locale: 'en', value: 'Password', status: 'approved' },
      { key_id: 5, locale: 'en', value: 'Save', status: 'approved' },
      { key_id: 6, locale: 'en', value: 'Cancel', status: 'approved' },
      { key_id: 7, locale: 'en', value: 'Welcome', status: 'approved' },
      { key_id: 8, locale: 'en', value: 'An error occurred', status: 'approved' },
      
      // German
      { key_id: 1, locale: 'de', value: 'Anmelden', status: 'approved' },
      { key_id: 2, locale: 'de', value: 'Abmelden', status: 'approved' },
      { key_id: 3, locale: 'de', value: 'E-Mail', status: 'approved' },
      { key_id: 4, locale: 'de', value: 'Passwort', status: 'approved' },
      { key_id: 5, locale: 'de', value: 'Speichern', status: 'approved' },
      { key_id: 6, locale: 'de', value: 'Abbrechen', status: 'approved' },
      
      // French
      { key_id: 1, locale: 'fr', value: 'Connexion', status: 'approved' },
      { key_id: 2, locale: 'fr', value: 'Déconnexion', status: 'approved' },
      { key_id: 3, locale: 'fr', value: 'E-mail', status: 'approved' },
      { key_id: 4, locale: 'fr', value: 'Mot de passe', status: 'approved' }
    ];

    await queryInterface.bulkInsert('translations',
      translations.map(t => ({
        ...t,
        author_id: 1,
        approved_by: 1,
        approved_at: new Date(),
        source: 'manual',
        version: 1,
        is_current: true,
        created_at: new Date(),
        updated_at: new Date()
      }))
    );

    // Create demo API key
    const demoApiKey = 'pgdb_demo_' + crypto.randomBytes(16).toString('hex');
    const keyHash = crypto.createHash('sha256').update(demoApiKey).digest('hex');

    await queryInterface.bulkInsert('api_keys', [{
      key_hash: keyHash,
      name: 'Demo API Key',
      user_id: 1,
      scopes: ['read', 'write'],
      rate_limit: 1000,
      is_active: true,
      created_at: new Date(),
      updated_at: new Date()
    }]);

    console.log('\n===========================================');
    console.log('Demo API Key (save this!):', demoApiKey);
    console.log('===========================================\n');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('api_keys', null, {});
    await queryInterface.bulkDelete('translations', null, {});
    await queryInterface.bulkDelete('translation_keys', null, {});
    await queryInterface.bulkDelete('locales', null, {});
    await queryInterface.bulkDelete('users', null, {});
  }
};