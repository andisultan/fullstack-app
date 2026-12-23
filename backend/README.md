# Backend Service

A backend service built with **Node.js, Express.js, TypeScript, Prisma ORM, and PostgreSQL**.

Designed with a focus on security, scalability, maintainability, and clean code practices.

## Architecture

This project follows **Feature-Based Architecture (FBA)** with a modular approach.

Each feature is organized into its own module, containing its routes, controllers, services, repositories, validations, and types.

The goal is to keep features independent, maintainable, reusable, and easy to extend as the application grows.

### Project Structure

```text
backend/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── app.ts
│   ├── app.test.ts
│   ├── server.ts
│   ├── integration.test.ts
│   ├── common/
│   │   ├── errors/
│   │   │   └── app-error.ts
│   │   ├── types/
│   │   │   └── api-response.type.ts
│   │   └── utils/
│   │       ├── jwt.util.ts
│   │       ├── pagination.util.ts
│   │       ├── password.util.ts
│   │       └── response.util.ts
│   ├── config/
│   │   ├── cors.ts
│   │   └── env.ts
│   ├── docs/
│   │   └── swagger.ts
│   ├── features/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.repository.ts
│   │   │   ├── auth.route.test.ts
│   │   │   ├── auth.route.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.types.ts
│   │   │   └── auth.validation.ts
│   │   ├── checkout/
│   │   ├── health/
│   │   │   ├── health.route.test.ts
│   │   │   └── health.route.ts
│   │   ├── inventory/
│   │   │   ├── inventory.repository.ts
│   │   │   └── inventory.service.ts
│   │   ├── orders/
│   │   ├── payment/
│   │   ├── products/
│   │   │   ├── product.auth.test.ts
│   │   │   ├── product.controller.ts
│   │   │   ├── product.repository.ts
│   │   │   ├── product.route.ts
│   │   │   ├── product.service.ts
│   │   │   ├── product.types.ts
│   │   │   └── product.validation.ts
│   │   ├── stock/
│   │   │   ├── stock.controller.ts
│   │   │   ├── stock.repository.ts
│   │   │   ├── stock.route.ts
│   │   │   ├── stock.service.ts
│   │   │   ├── stock.types.ts
│   │   │   └── stock.validation.ts
│   │   └── users/
│   ├── lib/
│   │   ├── logger.ts
│   │   ├── prisma.ts
│   │   └── shutdown.ts
│   ├── middlewares/
│   │   ├── auth.middleware.ts
│   │   ├── authorize.middleware.ts
│   │   ├── error.middleware.ts
│   │   ├── logger.middleware.ts
│   │   ├── not-found.middleware.ts
│   │   ├── rate-limit.middleware.ts
│   │   ├── request-id.middleware.ts
│   │   └── validate.middleware.ts
│   ├── test/
│   │   └── setup.ts
│   └── types/
│       └── express.d.ts
├── .env                    # Local environment variables (gitignored)
├── .env.example
├── .env.test
├── .gitignore
├── prisma7.config.ts
├── package.json
├── tsconfig.json
├── vitest.config.ts
└── README.md
```

### Architecture Responsibilities

| Layer        | Responsibility                                               |
| ------------ | ------------------------------------------------------------ |
| Features     | Organize application modules by business domain              |
| Routes       | Define API endpoints                                         |
| Controllers  | Handle HTTP requests and responses                           |
| Services     | Implement business logic and coordinate operations           |
| Repositories | Handle database operations using Prisma                      |
| Validations  | Validate incoming request data                               |
| Middlewares  | Handle authentication, authorization, and request processing |
| Config       | Manage application and database configuration                |
| Common       | Provide reusable cross-feature errors, types, and utilities  |

### Feature Module Structure

Each feature should own its business logic and related implementation.

Example:

```text
features/
└── auth/
    ├── auth.route.ts
    ├── auth.controller.ts
    ├── auth.service.ts
    ├── auth.repository.ts
    ├── auth.validation.ts
    └── auth.types.ts
```

Not every feature needs all these files. Add layers only when they provide meaningful separation of responsibilities.

### Request Lifecycle

```text
Client
  |
  v
Routes
  |
  v
Middlewares
  |
  v
Controllers
  |
  v
Services
  |
  v
Repositories
  |
  v
Prisma Client
  |
  v
PostgreSQL
```

### Dependency Rules

Follow these architectural rules to maintain clear boundaries:

- Routes should only define endpoints and attach middleware/controllers.
- Controllers should handle HTTP requests and responses.
- Services should contain business logic and remain independent of Express.
- Repositories should handle database access and Prisma queries.
- Validations should be defined within their respective features.
- Common modules should contain reusable infrastructure, not feature-specific business logic.
- Features should not directly access another feature's internal implementation.
- Cross-feature communication should happen through public service interfaces or explicit contracts.
- Avoid circular dependencies between features.
- Never expose sensitive database fields in API responses.

### Engineering Principles

- **SOLID** – Maintain clear responsibilities and extensible code.
- **DRY** – Avoid unnecessary code duplication.
- **KISS** – Prefer simple and practical solutions.
- **Separation of Concerns** – Separate HTTP handling, business logic, and database operations.
- **Type Safety** – Use TypeScript and Prisma-generated types.
- **Security First** – Validate inputs, protect sensitive data, and enforce authorization.
- **Error Handling** – Use centralized error handling.
- **Testability** – Write unit and integration tests for critical functionality.
- **Scalability** – Keep features modular and loosely coupled.

---

## Run App

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- PostgreSQL

### 1. Clone Repository

```bash
git clone <repository-url>
cd <project-directory>
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Create a `.env` file based on `.env.example`.

```env
NODE_ENV=development
PORT=3000

DATABASE_URL="postgresql://username:password@localhost:5432/database_name"
```

### 4. Generate Prisma Client

```bash
npx prisma generate
```

### 5. Run Database Migrations

```bash
npx prisma migrate dev
```

### 6. Seed Database (Optional)

```bash
npx prisma db seed
```

### 7. Run Development Server

```bash
npm run dev
```

### Production

Build the application:

```bash
npm run build
```

Apply production migrations:

```bash
npx prisma migrate deploy
```

Start the application:

```bash
npm start
```

---

## Prisma Guide

A quick guide for changing the database structure during development.
Run all commands from the `backend` directory.

### General Workflow

1. Update `prisma/schema.prisma`.
2. Run a migration to create or modify tables and fields in the database.
3. Run generate so Prisma Client matches the latest schema.

For this project, make sure Prisma uses the project configuration (including `DATABASE_URL`) in `prisma7.config.ts`. If the CLI requires the configuration explicitly, add `--config prisma7.config.ts` to the command.

### Creating a New Table

Add a new model to `prisma/schema.prisma`, for example:

```prisma
model Product {
  id        String   @id @default(uuid()) @db.Uuid
  name      String   @db.VarChar(150)
  createdAt DateTime @default(now()) @map("created_at")

  @@map("products")
}
```

Then create and apply a migration:

```bash
npx prisma migrate dev --name create_products
```

The migration creates a new folder in `prisma/migrations/` and applies the change to the development database.

### Renaming or Adding a Field

For example, add a `phone` field to the `User` model:

```prisma
model User {
  // Other fields...
  phone String? @db.VarChar(20)
}
```

Then run:

```bash
npx prisma migrate dev --name add_user_phone
```

To change a field type, for example from `name String` to `name String @db.VarChar(150)`, update the schema and run a migration with a descriptive name:

```bash
npx prisma migrate dev --name update_user_name
```

Prisma may detect some changes as drop/create operations. Before applying risky field renames or type changes, review the migration SQL, especially if existing data needs to be moved or converted.

### Changing an Existing Field or Column

To rename a database column without renaming the Prisma/TypeScript field, use `@map`:

```prisma
displayName String @map("name")
```

If you want to rename both the Prisma field and database column:

```prisma
fullName String
```

Then run the migration and review the result. Manually renaming a field may be interpreted by Prisma as adding a new field and dropping the old field, which can risk losing existing data. To preserve data during a rename, use a safe SQL migration or appropriate SQL and backup steps.

### Generate Prisma Client

After changing the schema or cloning/checking out the project:

```bash
npx prisma generate
```

Prisma Client is generated according to the `generator` in `prisma/schema.prisma`. This project outputs it to `src/generated/prisma`.

> `prisma migrate dev` usually also runs generate, but run `generate` separately after schema changes to ensure the generated client is updated.

### Common Migration Commands

| Command                                              | Purpose                                                         |
| ---------------------------------------------------- | --------------------------------------------------------------- |
| `npx prisma migrate dev --name <name>`               | Create and apply a development migration                        |
| `npx prisma migrate dev --create-only --name <name>` | Create a migration file without applying it                     |
| `npx prisma migrate deploy`                          | Apply existing migrations to a target or production environment |
| `npx prisma migrate status`                          | Check migration status                                          |
| `npx prisma migrate reset`                           | Reset the database and reapply migrations                       |
| `npx prisma generate`                                | Generate Prisma Client again                                    |
| `npx prisma validate`                                | Validate the schema                                             |
| `npx prisma studio`                                  | Open Prisma Studio                                              |

For projects that require explicit configuration:

```bash
npx prisma --config prisma7.config.ts migrate dev --name create_products
npx prisma --config prisma7.config.ts generate
```

Use migrations for schema changes in shared development and production environments. Avoid using `db push` instead of migrations when changes need to be tracked and released.

---

## Git Commit Role

Follow the **Conventional Commits** specification to keep commit history consistent and readable.

### Commit Format

```text
<type>(<scope>): <description>
```

### Commit Types

| Type       | Description                             |
| ---------- | --------------------------------------- |
| `feat`     | Introduce a new feature                 |
| `fix`      | Fix a bug                               |
| `docs`     | Documentation changes                   |
| `style`    | Code formatting without logic changes   |
| `refactor` | Refactor code without changing behavior |
| `perf`     | Performance improvements                |
| `test`     | Add or update tests                     |
| `build`    | Build system or dependency changes      |
| `ci`       | CI/CD configuration changes             |
| `chore`    | Maintenance tasks                       |
| `revert`   | Revert a previous commit                |

### Examples

```bash
feat(auth): add user authentication
feat(users): implement user registration
feat(posts): add post management
fix(auth): handle expired refresh token
fix(users): prevent duplicate email registration
refactor(users): extract user business logic
perf(users): optimize database queries
docs: update backend documentation
test(auth): add login integration tests
build: update prisma dependency
chore: update project dependencies
```

### Commit Guidelines

- Use the imperative mood.
- Keep commit messages short and descriptive.
- Use lowercase descriptions.
- Use feature names as scopes when applicable.
- Separate unrelated changes into different commits.
- Do not commit `.env` or other sensitive credentials.
- Ensure tests and lint checks pass before committing.

---

## Development Guidelines

When developing a new feature, follow these guidelines:

1. Create a dedicated directory inside `src/features/`.
2. Define routes and request validation.
3. Implement controllers for HTTP handling.
4. Implement services for business logic.
5. Implement repositories when database access separation is needed.
6. Keep feature-specific types within the feature.
7. Reuse common modules and middlewares when appropriate.
8. Add tests for important business logic and API behavior.
9. Update Prisma schema and migrations when database changes are required.

### Before Submitting Code

- [ ] Follow the established Feature-Based Architecture.
- [ ] Keep business logic inside services.
- [ ] Keep database operations inside repositories when applicable.
- [ ] Validate all incoming request data.
- [ ] Handle errors consistently.
- [ ] Protect sensitive information.
- [ ] Use Prisma transactions when necessary.
- [ ] Avoid unnecessary database queries.
- [ ] Add or update relevant tests.
- [ ] Run lint and build checks.
- [ ] Review changes before committing.

---

## License

This project is private and intended for internal development unless otherwise specified.
