# Fullstack App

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
