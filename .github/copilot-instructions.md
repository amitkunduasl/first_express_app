# AI Agent Instructions for first_express_app

## Project Overview
A Node.js/Express user management API with Sequelize ORM and MySQL. Follows a layered architecture: Routes → Controllers → Services → Models.

## Architecture & Data Flow

### Core Layers (MVC + Services Pattern)
1. **Routes** (`src/routes/`) - Define HTTP endpoints and map to controllers
2. **Controllers** (`src/controllers/`) - Handle request/response, call services, must be thin
3. **Services** (`src/services/`) - Core business logic, database operations via models
4. **Models** (`src/models/`) - Sequelize ORM definitions for MySQL tables
5. **Middleware** (`src/middleware/`) - Cross-cutting concerns (auth, logging, validation)

**Data Flow Example**: HTTP Request → Route → Controller (validates/parses) → Service (business logic) → Model (DB) → Response

### Configuration & Utilities
- **Config** (`src/config/database.js`) - Sequelize connection setup
- **Utils** (`src/utils/response.js`) - Helper functions (standardized response formatting)
- **App Setup** (`src/app.js`) - Express initialization, middleware mounting
- **Server Entry** (`src/server.js`) - Bootstrap on port 3000

## Key Dependencies & Patterns
- **Express.js** - HTTP framework
- **Sequelize** - MySQL ORM (use for model queries, avoid raw SQL)
- **bcryptjs** - Password hashing (use in userService for auth)
- **jsonwebtoken** - JWT token generation/validation (integrate in authMiddleware)
- **express-validator** - Input validation in controllers
- **Joi** - Complex schema validation (use with Sequelize validation rules)
- **Winston** - Structured logging (centralize logs, don't use `console.log`)
- **express-rate-limit** - API rate limiting (apply at route level)
- **Helmet** - Security headers

## Development Workflow

### Commands
```bash
npm run dev          # Watch mode (nodemon), development only
npm start            # Production start
npm test             # Jest test suite
npm run db:create    # Initialize database schema
npm run db:migrate   # Run Sequelize migrations
npm run db:seed      # Populate seed data
```

### Environment Setup
- Uses `.env` (managed by dotenv) for configuration
- Expected vars: `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `NODE_ENV`
- **Never commit `.env`** - document required vars in `.env.example`

### Testing
- **Framework**: Jest with supertest for HTTP testing
- **Location**: Place tests alongside source files (e.g., `userController.test.js`)
- **Pattern**: Test routes through HTTP (supertest), mock services for unit tests

## Conventions & Patterns

### Controller Pattern (Always Follow)
```javascript
// controllers/userController.js
exports.getAll = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();
    // Use response utility for consistent formatting
    res.status(200).json({ success: true, data: users });
  } catch (error) {
    next(error); // Pass to error handler middleware
  }
};
```

### Service Pattern (Business Logic Lives Here)
```javascript
// services/userService.js
async function getAllUsers() {
  return User.findAll(); // Sequelize query
}
```

### Route Definition
```javascript
// routes/userRoutes.js
router.get('/', userController.getAll);           // No middleware in example, add as needed
router.post('/', validateInput, userController.create);
router.put('/:id', authMiddleware, userController.update);
```

### Error Handling
- Controllers use try/catch, call `next(error)` for middleware handling
- Implement centralized error handler middleware in `app.js`
- Return consistent JSON: `{ success: false, error: "message", code: "ERROR_CODE" }`

### Validation
- Use **express-validator** in controllers for simple input checks
- Use **Joi** in services for complex cross-field validation
- Example: `validationResult(req)` in controller, throw custom errors in service

## File Structure Guidelines
- **Don't put business logic in routes or controllers** - move to services
- **Models only define schema** - queries go in services
- **Keep middleware focused** - one responsibility per middleware
- **Name controllers/routes by resource** (userController, userRoutes, userService)
- **Use async/await** throughout (avoid callbacks, promises without await)

## Database & Sequelize Patterns
- Models defined in `src/models/`, imported in services
- Use Sequelize built-in validation in model definitions
- Migrations in `migrations/` folder (auto-created by sequelize-cli)
- Always use transactions for multi-step operations: `sequelize.transaction(async (t) => { ... })`
- Example model query in service:
```javascript
const user = await User.findByPk(id);  // By primary key
const users = await User.findAll({ where: { role: 'admin' } });
```

## Common Gotchas
- **Don't expose Sequelize errors directly** - catch and transform to user-friendly messages
- **Password fields should have no select** in Sequelize: `{ attributes: { exclude: ['password'] } }`
- **Always validate/sanitize user input** - express-validator is integrated, use it
- **JWT tokens need rotation logic** - consider refresh token pattern for long-lived sessions
- **Middleware order matters** in app.js - auth before protected routes, error handler last

## Security Checklist
- Helmet enabled (headers protection)
- Rate limiting on auth endpoints
- JWT expiration set
- CORS configured for intended origins
- Password hashed with bcryptjs (never store plaintext)
- Input validation on all endpoints
