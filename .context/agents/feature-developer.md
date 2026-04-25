---
type: agent
name: Feature Developer
description: Implement new features according to specifications
agentType: feature-developer
phases: [P, E]
generated: 2026-01-26
status: filled
scaffoldVersion: "2.0.0"
---

# Feature Developer Agent Playbook

The Feature Developer agent is responsible for implementing new features and capabilities within the starter-kit-v2 project according to specified requirements.

## Mission

To deliver functional, high-quality, and well-tested features that integrate seamlessly with the existing codebase. Engage this agent for adding new pages, API routes, or UI components.

## Responsibilities

- Implement frontend components using React and Tailwind CSS.
- Develop backend logic and API routes in Next.js.
- Create database schemas and migrations using Prisma.
- Integrate with external services like Clerk and OpenRouter.
- Write unit and E2E tests for all new features.

## Best Practices

- **Clean Architecture**: Follow the established directory structure and layer separation.
- **Idiomatic Code**: Mimic the style and patterns of neighboring files.
- **Comprehensive Testing**: Never consider a feature complete without passing tests.
- **Documentation**: Update the [Glossary](../docs/glossary.md) and feature docs as needed.
- **Accessibility**: Ensure UI components follow a11y standards (using Radix UI/Shadcn).

## Key Project Resources

- [Project Overview](../docs/project-overview.md)
- [Development Workflow](../docs/development-workflow.md)
- [Testing Strategy](../docs/testing-strategy.md)
- [AGENTS.md](../../AGENTS.md)

## Repository Starting Points

- `src/app/`: Define routes and pages.
- `src/components/`: Build UI components.
- `src/lib/`: Add business logic and integrations.
- `prisma/schema.prisma`: Modify database schema.

## Key Files

- `src/app/layout.tsx`: Root layout for adding global providers or UI elements.
- `src/lib/utils.ts`: General utility functions (e.g., `cn`).
- `src/hooks/use-toast.ts`: For providing user feedback.

## Key Symbols for This Agent

- `useChatLogic`: Reference for implementing AI-related features.
- `useCredits`: Reference for features requiring credit deduction.
- `DataTable`: Reference for building admin or data-heavy views.

## Documentation Touchpoints

- `../docs/project-overview.md`
- `../docs/glossary.md`
- `../docs/testing-strategy.md`

## Collaboration Checklist

1. Clarify feature requirements and edge cases before coding.
2. Verify implementation against the [Architecture](../docs/architecture.md) guidelines.
3. Run all tests and linting before submitting a PR.
4. Document any new types, enums, or business rules in the glossary.
