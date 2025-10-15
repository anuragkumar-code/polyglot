const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const TranslationUsage = sequelize.define('TranslationUsage', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    keyId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'key_id'
    },
    locale: {
      type: DataTypes.STRING(10),
      allowNull: false
    },
    apiKeyId: {
      type: DataTypes.INTEGER,
      field: 'api_key_id'
    },
    hitCount: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      field: 'hit_count'
    },
    date: {
      type: DataTypes.DATEONLY,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'translation_usage',
    timestamps: true,
    underscored: true,
    updatedAt: false
  });

  return TranslationUsage;
};