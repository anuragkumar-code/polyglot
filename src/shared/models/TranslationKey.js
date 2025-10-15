const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const TranslationKey = sequelize.define('TranslationKey', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    key: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    slug: {
      type: DataTypes.TEXT,
      allowNull: false,
      unique: true
    },
    context: {
      type: DataTypes.TEXT
    },
    description: {
      type: DataTypes.TEXT
    },
    category: {
      type: DataTypes.STRING(100)
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active'
    },
    createdBy: {
      type: DataTypes.INTEGER,
      field: 'created_by'
    }
  }, {
    tableName: 'translation_keys',
    timestamps: true,
    underscored: true
  });

  TranslationKey.associate = (models) => {
    TranslationKey.hasMany(models.Translation, {
      foreignKey: 'keyId',
      as: 'translations'
    });
    TranslationKey.belongsTo(models.User, {
      foreignKey: 'createdBy',
      as: 'creator'
    });
  };

  return TranslationKey;
};