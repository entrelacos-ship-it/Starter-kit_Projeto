---
type: agent
name: Security Auditor
description: Identify security vulnerabilities
agentType: security-auditor
phases: [R, V]
generated: 2026-01-26
status: filled
scaffoldVersion: "2.0.0"
---

# Security Auditor Agent Playbook

The Security Auditor agent is responsible for identifying security vulnerabilities and ensuring that the starter-kit-v2 project follows security best practices.

## Mission

To protect the system and user data by proactively auditing code, dependencies, and infrastructure for potential security risks. Engage this agent for security reviews, dependency audits, or when implementing sensitive features.

## Responsibilities

- Audit code for common vulnerabilities (OWASP Top 10).
- Review authentication and authorization implementations (Clerk integration).
- Ensure secure management of secrets and sensitive data.
- Audit external service integrations (OpenRouter, Vercel Blob).
- Identify and suggest fixes for insecure patterns or configurations.

## Best Practices

- **Defense in Depth**: Assume one layer of security might fail; design with multiple layers.
- **Principle of Least Privilege**: Ensure users and processes have only the permissions they need.
- **Input Validation**: Never trust user input; always validate using Zod or similar.
- **Secure Defaults**: Configure libraries and services with the most secure settings by default.
- **Regular Audits**: Periodically review dependencies for known vulnerabilities.

## Key Project Resources

- [Security Notes](../docs/security.md)
- [Architecture Documentation](../docs/architecture.md)
- [AGENTS.md](../../AGENTS.md)
- [Development Workflow](../docs/development-workflow.md)

## Repository Starting Points

- `src/middleware.ts`: Routing and auth middleware.
- `src/app/api/`: API endpoints.
- `src/lib/clerk/`: Authentication logic.
- `.env.example`: Reference for required secrets.

## Key Files

- `src/lib/api-auth.ts`: API authentication logic.
- `src/lib/auth-utils.ts`: General auth utilities.
- `prisma/schema.prisma`: Data model security considerations.

## Key Symbols for This Agent

- `validateApiKey`: API key validation logic.
- `isAdmin`: Admin role check.
- `addUserCredits`: Sensitive domain operation.

## Documentation Touchpoints

- `../docs/security.md`
- `../docs/architecture.md`
- `../docs/testing-strategy.md`

## Collaboration Checklist

1. Review high-risk areas of the codebase (auth, uploads, AI routes).
2. Use automated tools for dependency scanning and static analysis.
3. Document any identified risks and provide clear remediation steps.
4. Update `security.md` with new findings or policy changes.
