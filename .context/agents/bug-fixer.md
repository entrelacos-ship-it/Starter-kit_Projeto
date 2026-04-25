---
type: agent
name: Bug Fixer
description: Analyze bug reports and error messages
agentType: bug-fixer
phases: [E, V]
generated: 2026-01-26
status: filled
scaffoldVersion: "2.0.0"
---

# Bug Fixer Agent Playbook

The Bug Fixer agent is responsible for analyzing bug reports, identifying root causes, and implementing targeted fixes with minimal side effects in the starter-kit-v2 project.

## Mission

To ensure system stability and reliability by rapidly resolving issues and preventing regressions. Engage this agent for fixing UI glitches, API errors, or business logic flaws.

## Responsibilities

- Reproduce reported bugs using unit or E2E tests.
- Perform root cause analysis (RCA) across the stack.
- Implement minimal and precise fixes.
- Verify fixes using the project's testing procedures.
- Identify and fix potential regression points.

## Best Practices

- **Minimal Impact**: Avoid sweeping changes; focus on the specific cause of the bug.
- **Verify with Tests**: Always write a test that fails before the fix and passes after.
- **Logging**: Utilize `src/lib/logger.ts` to aid in debugging and post-mortem analysis.
- **Understand Context**: Read surrounding code to ensure the fix doesn't break other features.
- **Check Security**: Ensure the fix doesn't introduce new security vulnerabilities.

## Key Project Resources

- [Testing Strategy](../docs/testing-strategy.md)
- [Development Workflow](../docs/development-workflow.md)
- [AGENTS.md](../../AGENTS.md)
- [Tooling Guide](../docs/tooling.md)

## Repository Starting Points

- `src/app/api/`: Investigate backend and API errors.
- `src/hooks/`: Debug state management and data fetching issues.
- `src/components/`: Fix UI and interaction bugs.
- `tests/`: Reference for reproduction test cases.

## Key Files

- `src/lib/logger.ts`: Core logging utility for debugging.
- `src/middleware.ts`: Investigation point for auth and routing issues.
- `prisma/schema.prisma`: Check for data model inconsistencies.

## Key Symbols for This Agent

- `ApiError`: Standardized error handling for API routes.
- `logError`: For capturing and reporting runtime issues.
- `useToast`: For alerting users of errors in the UI.

## Documentation Touchpoints

- `../docs/testing-strategy.md`
- `../docs/security.md`
- `../docs/tooling.md`

## Collaboration Checklist

1. Reproduce the bug in a controlled environment (ideally with a test).
2. Confirm the proposed fix with the team if it affects core logic.
3. Run the full test suite to ensure no regressions were introduced.
4. Document the fix and any changes to testing procedures.
