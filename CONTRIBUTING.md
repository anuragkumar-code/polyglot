# Contributing to PolyglotDB

Thank you for your interest in contributing to PolyglotDB! We welcome contributions from the community.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/polyglotdb.git`
3. Create a feature branch: `git checkout -b feature/amazing-feature`
4. Make your changes
5. Run tests: `npm test`
6. Commit your changes: `git commit -m 'Add amazing feature'`
7. Push to your fork: `git push origin feature/amazing-feature`
8. Open a Pull Request

## Development Guidelines

### Code Style

- Use ESLint configuration provided
- Follow existing code patterns
- Write descriptive variable names
- Add JSDoc comments for complex functions

### Module Structure

When creating a new module:

```
src/modules/your-module/
├── routes.js       # Express routes
├── controller.js   # Request handlers
├── service.js      # Business logic
└── validators.js   # Joi validation schemas
```

### Testing

- Write unit tests for services
- Write integration tests for API endpoints
- Maintain >80% code coverage

```bash
npm test
npm run test:coverage
```

### Commit Messages

Use conventional commits:

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `refactor:` Code refactoring
- `test:` Test updates
- `chore:` Build/tooling changes

Example: `feat: add machine translation support`

## Adding New Features

### New Language Support

1. Add locale to `seeders/locales.js`
2. Update documentation
3. Add test cases

### New SDK

Create SDK in `sdks/your-language/`:

1. Implement core methods: `translate()`, `translateBulk()`
2. Add caching layer
3. Write usage examples
4. Update README

### New API Endpoint

1. Add route in appropriate module
2. Create controller method
3. Implement service logic
4. Add validation schema
5. Write tests
6. Update API documentation

## Pull Request Process

1. Update README if needed
2. Add tests for new features
3. Ensure all tests pass
4. Update CHANGELOG.md
5. Request review from maintainers

## Code Review

Maintainers will review your PR for:

- Code quality and style
- Test coverage
- Documentation
- Performance implications
- Security considerations

## Community

- Join our [Discord](https://discord.gg/polyglotdb)
- Follow [@polyglotdb](https://twitter.com/polyglotdb)
- Read our [Code of Conduct](CODE_OF_CONDUCT.md)

## License

By contributing, you agree that your contributions will be licensed under the MIT License.