const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Translation = sequelize.define('Translation', {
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
    value: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    pluralizedValues: {
      type: DataTypes.JSONB,
      field: 'pluralized_values'
    },
    variables: {
      type: DataTypes.JSONB
    },
    authorId: {
      type: DataTypes.INTEGER,
      field: 'author_id'
    },
    approvedBy: {
      type: DataTypes.INTEGER,
      field: 'approved_by'
    },
    approvedAt: {
      type: DataTypes.DATE,
      field: 'approved_at'
    },
    status: {
      type: DataTypes.STRING(50),
      defaultValue: 'pending'
    },
    source: {
      type: DataTypes.STRING(32),
      defaultValue: 'manual'
    },
    qualityScore: {
      type: DataTypes.DECIMAL(3, 2),
      field: 'quality_score'
    },
    version: {
      type: DataTypes.INTEGER,
      defaultValue: 1
    },
    isCurrent: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_current'
    }
  }, {
    tableName: 'translations',
    timestamps: true,
    underscored: true
  });

  Translation.associate = (models) => {
    Translation.belongsTo(models.TranslationKey, {
      foreignKey: 'keyId',
      as: 'translationKey'
    });
    Translation.belongsTo(models.User, {
      foreignKey: 'authorId',
      as: 'author'
    });
    Translation.belongsTo(models.User, {
      foreignKey: 'approvedBy',
      as: 'approver'
    });
  };

  return Translation;
};