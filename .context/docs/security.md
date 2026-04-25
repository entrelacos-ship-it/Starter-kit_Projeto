# Security & Compliance Notes

This document captures the security policies and guardrails implemented in the starter-kit-v2 to ensure data protection and system integrity.

## Authentication & Authorization

- **Identity Provider**: [Clerk](https://clerk.com/) is used for all authentication and user management tasks.
- **Authentication Flow**: Uses Clerk's secure hosted components or elements for sign-in and sign-up.
- **Session Management**: Handled by Clerk via secure, HTTP-only cookies.
- **Authorization Model**:
  - **Admin Access**: Protected via the `isAdmin` utility (`src/lib/admin-utils.ts`) which checks for specific metadata or roles in the Clerk user object.
  - **Protected Routes**: Managed through Next.js Middleware (`src/middleware.ts`) and layout-level checks.
  - **API Security**: API routes validate the user session using Clerk's `auth()` helper.

## Secrets & Sensitive Data

- **Storage**: Sensitive data like API keys (OpenRouter, Clerk, Database) MUST be stored in environment variables (`.env`).
- **Secrets Management**: In production, use a secure vault (e.g., Vercel Environment Variables, AWS Secrets Manager).
- **Rotation**: API keys should be rotated periodically according to internal security policies.
- **Data Classification**:
  - **Public**: Assets in the `public/` directory.
  - **Private**: User data, usage logs, and billing information.

## API Security & Guardrails

- **Rate Limiting**: (Recommended) Implement rate limiting for AI API routes to prevent abuse.
- **Input Validation**: All user-provided data is validated using Zod schemas before being processed or stored.
- **Credit Validation**: Credit deductions are performed server-side (`src/lib/credits/validate-credits.ts`) to prevent balance manipulation.

## Incident Response

In case of a security incident:

1. Identify and isolate the affected systems or user accounts.
2. Revoke compromised API keys or credentials.
3. Notify relevant stakeholders and users if data exposure occurred.
4. Perform a post-incident analysis to prevent recurrence.
