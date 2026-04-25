# Architecture Notes

This document outlines the architectural design and system boundaries of the starter-kit-v2. The system is designed as a modular Next.js application, emphasizing type safety, scalability, and ease of feature integration.

## System Architecture Overview

The application follows a Monolithic Next.js architecture deployed as a server-side rendered (SSR) application. It utilizes the App Router for nested layouts and efficient data fetching. Requests are handled through Next.js Middleware for authentication and then routed to either Server Components for rendering or API Routes for business logic processing.

## Architectural Layers

- **Config**: Application and environment configuration (`src/lib/brand-config.ts`, `.env`).
- **Controllers**: API Route handlers managing request/response cycles (`src/app/api/`).
- **Components**: UI layer utilizing Atomic Design principles or feature-based organization (`src/components/`).
- **Hooks**: State management and data fetching logic (`src/hooks/`).
- **Utils/Lib**: Core business logic and external integrations (`src/lib/`).
- **Data Layer**: Database schema and ORM access (`prisma/`, `src/lib/db.ts`).

> See [`codebase-map.json`](./codebase-map.json) for complete symbol counts and dependency graphs.

## Detected Design Patterns

| Pattern    | Confidence | Locations                        | Description                                                       |
| ---------- | ---------- | -------------------------------- | ----------------------------------------------------------------- |
| Singleton  | High       | `src/lib/cache.ts` (SimpleCache) | Ensures a single cache instance for the application.              |
| Provider   | High       | `src/contexts/`                  | React Context providers for global state (Theme, Auth, Dev Mode). |
| Factory    | Medium     | `src/lib/storage/index.ts`       | Dynamically selects storage providers (Vercel Blob, Replit).      |
| Repository | Medium     | `src/lib/queries/`               | Encapsulates data access logic.                                   |

## Entry Points

- [Main App](src/app/layout.tsx): Root layout and provider initialization.
- [Admin Portal](src/app/admin/page.tsx): Entry point for administrative functions.
- [AI Chat](<src/app/(protected)/ai-chat/page.tsx>): Core AI interaction feature.

## Public API

The system exposes several internal APIs and hooks for feature development:

- `useCredits`: Manages user credit balance and deductions.
- `useChatLogic`: Encapsulates AI chat interaction flows.
- `apiClient`: Standardized fetch wrapper for internal API calls.

## External Service Dependencies

- **Clerk**: Authentication and user management.
- **OpenRouter**: Unified API for accessing various LLMs.
- **Vercel Blob**: Cloud storage for user uploads.
- **PostgreSQL**: Primary data store.

## Top Directories Snapshot

- `src/app`: ~120 files (Routes and Pages)
- `src/components`: ~80 files (UI Components)
- `src/lib`: ~40 files (Business Logic)
- `src/hooks`: ~30 files (State Logic)

## Related Resources

- [Project Overview](project-overview.md)
- [Development Workflow](development-workflow.md)
- [Tooling Guide](tooling.md)
