const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const TranslationHistory = sequelize.define('TranslationHistory', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    translationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'translation_id'
    },
    oldValue: {
      type: DataTypes.TEXT,
      field: 'old_value'
    },
    newValue: {
      type: DataTypes.TEXT,
      field: 'new_value'
    },
    changedBy: {
      type: DataTypes.INTEGER,
      field: 'changed_by'
    },
    changeReason: {
      type: DataTypes.TEXT,
      field: 'change_reason'
    }
  }, {
    tableName: 'translation_history',
    timestamps: true,
    underscored: true,
    updatedAt: false
  });

  return TranslationHistory;
};