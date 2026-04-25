# Project Overview

This project is a comprehensive Next.js starter kit (v2) designed for building SaaS applications with integrated AI capabilities, subscription management, and a robust admin dashboard. It provides a solid foundation for developers to quickly launch applications with pre-built features like authentication, billing, and AI chat.

> **Detailed Analysis**: For complete symbol counts, architecture layers, and dependency graphs, see [`codebase-map.json`](./codebase-map.json).

## Quick Facts

- **Root**: `C:\Users\danon\Documents\Works\starter-kit-v2`
- **Primary Language**: TypeScript (Next.js App Router)
- **Key Entry Points**:
  - `src/middleware.ts`: Authentication and routing middleware.
  - `src/app/layout.tsx`: Root application layout.
  - `src/app/(public)/page.tsx`: Landing page.
- **Full analysis**: [`codebase-map.json`](./codebase-map.json)

## Entry Points

- [Middleware](src/middleware.ts): Handles session validation and protected route redirects.
- [Root Layout](src/app/layout.tsx): Defines the global structure and providers.
- [API Routes](src/app/api/): Backend logic for credits, AI, and subscriptions.

## Key Exports

For a full list of exports, including hooks like `useCredits` and `useChatLogic`, refer to [`codebase-map.json`](./codebase-map.json).

## File Structure & Code Organization

- `src/app/` — Next.js App Router pages and API routes.
- `src/components/` — React components categorized by feature (admin, ai-chat, billing, etc.).
- `src/lib/` — Core business logic, utilities, and service integrations (Clerk, Prisma, Storage).
- `src/hooks/` — Custom React hooks for state and data fetching.
- `prisma/` — Database schema and migrations.
- `tests/` — E2E and unit test suites.

## Technology Stack Summary

- **Framework**: Next.js 15+ (React 19)
- **Styling**: Tailwind CSS with Shadcn UI components.
- **Database**: PostgreSQL with Prisma ORM.
- **Auth**: Clerk for user management and authentication.
- **AI**: Integration with OpenRouter and local AI processing.
- **Billing**: Clerk Commerce / Stripe (implied by commerce-plans).
- **Testing**: Playwright (E2E) and Vitest (Unit).

## Core Framework Stack

The application follows a modular monolith architecture using Next.js. It leverages Server Components for performance and Client Components for interactive features like AI chat. Data persistence is handled via Prisma, ensuring type-safe database operations.

## UI & Interaction Libraries

- **Shadcn UI**: Accessible component library built on Radix UI.
- **Framer Motion**: Used for fluid animations and text effects.
- **Lucide React**: Icon library.

## Getting Started Checklist

1. Install dependencies: `npm install`
2. Configure environment variables: Copy `.env.example` to `.env` and fill in Clerk and Database URLs.
3. Initialize the database: `npx prisma migrate dev`
4. Start the development server: `npm run dev`
5. Verify setup by visiting `http://localhost:3000`.

## Next Steps

- Review [Architecture](architecture.md) for deep dives into system design.
- Check [Development Workflow](development-workflow.md) for contribution guidelines.
