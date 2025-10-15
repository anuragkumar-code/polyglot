'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Users table
    await queryInterface.createTable('users', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      email: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: true
      },
      name: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      password_hash: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      role: {
        type: Sequelize.STRING(50),
        defaultValue: 'contributor'
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // API Keys table
    await queryInterface.createTable('api_keys', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      key_hash: {
        type: Sequelize.TEXT,
        allowNull: false,
        unique: true
      },
      name: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      user_id: {
        type: Sequelize.INTEGER,
        references: {
          model: 'users',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      scopes: {
        type: Sequelize.ARRAY(Sequelize.TEXT),
        defaultValue: ['read']
      },
      rate_limit: {
        type: Sequelize.INTEGER,
        defaultValue: 1000
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      last_used_at: {
        type: Sequelize.DATE
      },
      expires_at: {
        type: Sequelize.DATE
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // Translation Keys table
    await queryInterface.createTable('translation_keys', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      key: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      slug: {
        type: Sequelize.TEXT,
        allowNull: false,
        unique: true
      },
      context: {
        type: Sequelize.TEXT
      },
      description: {
        type: Sequelize.TEXT
      },
      category: {
        type: Sequelize.STRING(100)
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      created_by: {
        type: Sequelize.INTEGER,
        references: {
          model: 'users',
          key: 'id'
        }
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // Translations table
    await queryInterface.createTable('translations', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      key_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'translation_keys',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      locale: {
        type: Sequelize.STRING(10),
        allowNull: false
      },
      value: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      pluralized_values: {
        type: Sequelize.JSONB
      },
      variables: {
        type: Sequelize.JSONB
      },
      author_id: {
        type: Sequelize.INTEGER,
        references: {
          model: 'users',
          key: 'id'
        }
      },
      approved_by: {
        type: Sequelize.INTEGER,
        references: {
          model: 'users',
          key: 'id'
        }
      },
      approved_at: {
        type: Sequelize.DATE
      },
      status: {
        type: Sequelize.STRING(50),
        defaultValue: 'pending'
      },
      source: {
        type: Sequelize.STRING(32),
        defaultValue: 'manual'
      },
      quality_score: {
        type: Sequelize.DECIMAL(3, 2)
      },
      version: {
        type: Sequelize.INTEGER,
        defaultValue: 1
      },
      is_current: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // Translation History table
    await queryInterface.createTable('translation_history', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      translation_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'translations',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      old_value: {
        type: Sequelize.TEXT
      },
      new_value: {
        type: Sequelize.TEXT
      },
      changed_by: {
        type: Sequelize.INTEGER,
        references: {
          model: 'users',
          key: 'id'
        }
      },
      change_reason: {
        type: Sequelize.TEXT
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // Locales table
    await queryInterface.createTable('locales', {
      code: {
        type: Sequelize.STRING(10),
        primaryKey: true
      },
      name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      native_name: {
        type: Sequelize.STRING(100)
      },
      direction: {
        type: Sequelize.STRING(3),
        defaultValue: 'ltr'
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      fallback_locale: {
        type: Sequelize.STRING(10)
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // Translation Usage table
    await queryInterface.createTable('translation_usage', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      key_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'translation_keys',
          key: 'id'
        }
      },
      locale: {
        type: Sequelize.STRING(10),
        allowNull: false
      },
      api_key_id: {
        type: Sequelize.INTEGER,
        references: {
          model: 'api_keys',
          key: 'id'
        }
      },
      hit_count: {
        type: Sequelize.INTEGER,
        defaultValue: 1
      },
      date: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // Create indexes
    await queryInterface.addIndex('translations', ['key_id', 'locale'], {
      name: 'idx_translations_key_locale'
    });
    await queryInterface.addIndex('translations', ['status']);
    await queryInterface.addIndex('translation_keys', ['slug']);
    await queryInterface.addIndex('translation_keys', ['category']);
    await queryInterface.addIndex('api_keys', ['key_hash']);
    await queryInterface.addIndex('translation_usage', ['date']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('translation_usage');
    await queryInterface.dropTable('locales');
    await queryInterface.dropTable('translation_history');
    await queryInterface.dropTable('translations');
    await queryInterface.dropTable('translation_keys');
    await queryInterface.dropTable('api_keys');
    await queryInterface.dropTable('users');
  }
};