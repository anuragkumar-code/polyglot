const { Sequelize } = require('sequelize');
const config = require('../config/database');
const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  dbConfig
);

const models = {
  User: require('./User')(sequelize),
  ApiKey: require('./ApiKey')(sequelize),
  TranslationKey: require('./TranslationKey')(sequelize),
  Translation: require('./Translation')(sequelize),
  TranslationHistory: require('./TranslationHistory')(sequelize),
  Locale: require('./Locale')(sequelize),
  TranslationUsage: require('./TranslationUsage')(sequelize)
};

// Define associations
Object.values(models).forEach(model => {
  if (model.associate) {
    model.associate(models);
  }
});

module.exports = { sequelize, ...models };