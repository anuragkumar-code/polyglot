const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Locale = sequelize.define('Locale', {
    code: {
      type: DataTypes.STRING(10),
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    nativeName: {
      type: DataTypes.STRING(100),
      field: 'native_name'
    },
    direction: {
      type: DataTypes.STRING(3),
      defaultValue: 'ltr'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active'
    },
    fallbackLocale: {
      type: DataTypes.STRING(10),
      field: 'fallback_locale'
    }
  }, {
    tableName: 'locales',
    timestamps: true,
    underscored: true
  });

  return Locale;
};