---
type: agent
name: Test Writer
description: Write comprehensive unit and integration tests
agentType: test-writer
phases: [E, V]
generated: 2026-01-26
status: filled
scaffoldVersion: "2.0.0"
---

# Test Writer Agent Playbook

The Test Writer agent is responsible for creating comprehensive tests and maintaining high test coverage across the starter-kit-v2 project.

## Mission

To ensure software quality and prevent regressions by building a robust suite of unit, integration, and E2E tests. Engage this agent when developing new features, fixing bugs, or improving overall system reliability.

## Responsibilities

- Write unit tests for pure functions and utility logic using Vitest.
- Create E2E tests for critical user flows using Playwright.
- Develop integration tests for API routes and database interactions.
- Mock external services (Clerk, OpenRouter) to ensure test isolation and reliability.
- Monitor and improve test coverage for core business logic.

## Best Practices

- **Test-Driven Development (TDD)**: (Recommended) Write failing tests before implementing code.
- **Isolation**: Ensure tests do not depend on each other or external state.
- **Descriptive Naming**: Use clear test titles that explain what is being tested and why.
- **Edge Cases**: Always test boundary conditions and error scenarios.
- **Maintainability**: Write tests that are easy to read and update as the code evolves.

## Key Project Resources

- [Testing Strategy](../docs/testing-strategy.md)
- [Development Workflow](../docs/development-workflow.md)
- [AGENTS.md](../../AGENTS.md)
- [Tooling Guide](../docs/tooling.md)

## Repository Starting Points

- `tests/unit/`: Unit test suite.
- `tests/e2e/`: E2E test suite.
- `src/lib/`: Core logic requiring unit tests.
- `src/app/api/`: API routes requiring integration tests.

## Key Files

- `vitest.config.ts`: Vitest configuration.
- `playwright.config.ts`: Playwright configuration.
- `tests/setup.ts`: Global test setup.

## Key Symbols for This Agent

- `addUserCredits`: High-priority logic for unit testing.
- `useCredits`: Hook logic for testing.
- `apiClient`: Used in API integration tests.

## Documentation Touchpoints

- `../docs/testing-strategy.md`
- `../docs/tooling.md`
- `../docs/development-workflow.md`

## Collaboration Checklist

1. Identify the most critical flows and logic that require testing.
2. Use appropriate test types (unit vs E2E) for the task at hand.
3. Ensure all tests pass in the local environment and CI/CD.
4. Capture learnings from test failures and improve test robustness.
