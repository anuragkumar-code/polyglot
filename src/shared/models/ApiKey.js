const { DataTypes } = require('sequelize');
const crypto = require('crypto');

module.exports = (sequelize) => {
  const ApiKey = sequelize.define('ApiKey', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    keyHash: {
      type: DataTypes.TEXT,
      allowNull: false,
      unique: true,
      field: 'key_hash'
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    userId: {
      type: DataTypes.INTEGER,
      field: 'user_id'
    },
    scopes: {
      type: DataTypes.ARRAY(DataTypes.TEXT),
      defaultValue: ['read']
    },
    rateLimit: {
      type: DataTypes.INTEGER,
      defaultValue: 1000,
      field: 'rate_limit'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active'
    },
    lastUsedAt: {
      type: DataTypes.DATE,
      field: 'last_used_at'
    },
    expiresAt: {
      type: DataTypes.DATE,
      field: 'expires_at'
    }
  }, {
    tableName: 'api_keys',
    timestamps: true,
    underscored: true
  });

  ApiKey.associate = (models) => {
    ApiKey.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user'
    });
  };

  ApiKey.generateKey = () => {
    return 'pgdb_' + crypto.randomBytes(32).toString('hex');
  };

  ApiKey.hashKey = (key) => {
    return crypto.createHash('sha256').update(key).digest('hex');
  };

  return ApiKey;
};