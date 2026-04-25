# Testing Strategy

Quality is maintained in starter-kit-v2 through a multi-layered testing strategy that combines unit tests for business logic and end-to-end (E2E) tests for critical user flows.

## Test Types

- **Unit Tests**:
  - **Framework**: [Vitest](https://vitest.dev/)
  - **Convention**: Files are located in `tests/unit/` or alongside source files as `*.test.ts`.
  - **Focus**: Pure functions, utility logic, and React hooks in isolation.
- **E2E Tests**:
  - **Framework**: [Playwright](https://playwright.dev/)
  - **Convention**: Files are located in `tests/e2e/` and named `*.spec.ts`.
  - **Focus**: Complete user journeys, including authentication, credit deduction, and AI chat interactions.
- **Integration Tests**:
  - **Focus**: Verifying interactions between multiple components or services (e.g., API routes and the database).

## Running Tests

Use the following commands to execute tests:

- **Run All Tests**:
  ```powershell
  npm test
  ```
- **Run Unit Tests**:
  ```powershell
  npx vitest
  ```
- **Run E2E Tests**:
  ```powershell
  npx playwright test
  ```
- **Run E2E Tests (with UI)**:
  ```powershell
  npx playwright test --ui
  ```

## Quality Gates

- **Linting**: Run `npm run lint` to ensure code adheres to ESLint configurations.
- **Type Checking**: Run `npx tsc --noEmit` to verify TypeScript types.
- **Pre-commit**: (Recommended) Use Husky to run linting and unit tests before each commit.
- **Coverage**: Maintain a reasonable level of coverage for critical logic in `src/lib/` and `src/hooks/`.

## Troubleshooting

- **Flaky E2E Tests**: Often caused by timing issues or network latency. Use Playwright's `auto-waiting` and `assertions` properly.
- **Environment Context**: Ensure `.env.test` is configured if tests require specific database or API mock settings.
