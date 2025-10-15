# PolyglotDB

🌍 **Fast, framework-agnostic translation service for modern applications**

PolyglotDB is an open-source translation management system designed for developers who need a simple, scalable solution for managing UI strings across multiple languages.

## Features

- 🚀 **Ultra-fast**: Redis caching with intelligent TTL management
- 🔌 **Easy Integration**: SDKs for PHP, JavaScript, Python, and more
- 🛡️ **Secure**: API key authentication, rate limiting, RBAC
- 👥 **Collaborative**: Built-in contributor system with approval workflows
- 📊 **Analytics**: Track translation usage and popularity
- 🎯 **Production-Ready**: Modular architecture, comprehensive error handling
- 🌐 **i18n Ready**: Pluralization, variables, RTL support

## Quick Start

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/polyglotdb.git
cd polyglotdb

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start services with Docker
docker-compose up -d

# Run migrations
npm run migrate

# Seed demo data
npm run seed

# Start development server
npm run dev
```

The API will be available at `http://localhost:3000`

### Basic Usage

#### Using JavaScript SDK

```javascript
const PolyglotDB = require('./sdks/javascript/polyglotdb');

const polyglot = new PolyglotDB('your-api-key');

// Single translation
const loginText = await polyglot.translate('login', 'de');
console.log(loginText); // "Anmelden"

// Bulk translations
const translations = await polyglot.translateBulk(
  ['login', 'logout', 'save'],
  'fr'
);
```

#### Using PHP SDK

```php
require_once 'sdks/php/PolyglotDB.php';

$polyglot = new PolyglotDB('your-api-key');

// Single translation
$loginText = $polyglot->translate('login', 'de');

// In Laravel
echo polyglot('welcome', 'en'); // Helper function
```

#### Using REST API

```bash
# Get single translation
curl -H "X-API-Key: your-api-key" \
  "http://localhost:3000/api/v1/translate?key=login&locale=de"

# Bulk translations
curl -X POST \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{"keys":["login","logout"],"locale":"de"}' \
  http://localhost:3000/api/v1/translate/bulk
```

## API Documentation

### Public Endpoints

#### GET `/api/v1/translate`
Get a single translation.

**Query Parameters:**
- `key` (required): Translation key
- `locale` (required): Target locale code
- `fallback` (optional): Use fallback locale (default: true)

#### POST `/api/v1/translate/bulk`
Get multiple translations at once.

**Body:**
```json
{
  "keys": ["login", "logout", "save"],
  "locale": "de",
  "fallback": true
}
```

### Admin Endpoints

All admin endpoints require JWT authentication via `Authorization: Bearer <token>` header.

#### POST `/api/v1/admin/keys`
Create a new translation key.

#### POST `/api/v1/admin/translations`
Add a translation for a key.

#### POST `/api/v1/admin/translations/:id/approve`
Approve a pending translation.

#### GET `/api/v1/admin/analytics/usage`
Get usage analytics.

See full API documentation in `/docs/API.md`

## Architecture

PolyglotDB uses a hybrid MVC+DDD architecture:

```
src/
├── modules/          # Feature modules (Translation, Admin, Auth)
│   └── translation/
│       ├── routes.js
│       ├── controller.js
│       ├── service.js
│       └── validators.js
├── shared/          # Shared resources
│   ├── models/
│   ├── middleware/
│   └── utils/
└── infrastructure/  # External integrations
    ├── cache/
    ├── database/
    └── external/
```

Each module is self-contained with its own routes, controllers, services, and validators.

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### Development Setup

```bash
# Install dependencies
npm install

# Run tests
npm test

# Lint code
npm run lint

# Run migrations
npm run migrate
```

### Adding a New Module

1. Create module directory in `src/modules/`
2. Add routes, controller, service, validators
3. Register routes in `src/app.js`
4. Add tests in `tests/modules/`

## Configuration

### Environment Variables

See `.env.example` for all available options.

### Redis Caching

Translations are cached with the pattern: `polyglot:{locale}:{key}`

Default TTL: 24 hours

### Rate Limiting

- Default: 1000 requests/minute per API key
- Configurable per API key via admin panel

## Deployment

### Using Docker

```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Manual Deployment

1. Set up PostgreSQL and Redis
2. Configure environment variables
3. Run migrations: `npm run migrate`
4. Start with PM2: `pm2 start src/server.js`

## License

MIT License - see [LICENSE](LICENSE) file

## Support

- 📖 [Documentation](https://docs.polyglotdb.com)
- 💬 [Discord Community](https://discord.gg/polyglotdb)
- 🐛 [Issue Tracker](https://github.com/your-org/polyglotdb/issues)
- 📧 Email: support@polyglotdb.com

## Roadmap

- [ ] GraphQL API
- [ ] Machine translation integration (DeepL, Google)
- [ ] Web-based admin UI
- [ ] CDN edge caching
- [ ] Webhooks for translation updates
- [ ] CLI tool for bulk operations
- [ ] More SDKs (Python, Ruby, Go)

---

Made with ❤️ by the PolyglotDB community
