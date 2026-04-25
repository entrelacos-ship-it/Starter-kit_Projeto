# Glossary & Domain Concepts

This document defines the terminology, domain entities, and business rules used throughout the starter-kit-v2 project.

## Core Terms

- **Credits**: The internal currency used by users to consume AI features.
- **AI Chat**: The interface where users interact with LLMs via OpenRouter.
- **Admin Dashboard**: A secure portal for administrators to manage users, credits, and system settings.
- **Clerk**: The third-party provider used for authentication and subscription management.
- **OpenRouter**: A unified API gateway used to access multiple Large Language Models (LLMs).
- **Prisma**: The ORM used for database interactions.
- **Shadcn UI**: The component library used for building the user interface.

## Type Definitions

Key interfaces and types used in the codebase:

- `CreditData`: Defines the structure of user credit information (`src/hooks/use-credits.ts`).
- `ChatMessage`: Represents a single message in a chat session (`src/components/chat/message-bubble.tsx`).
- `BillingPlan`: Defines the structure of a subscription plan (`src/components/admin/plans/types.ts`).
- `StorageProvider`: Interface for different storage backends (`src/lib/storage/types.ts`).

## Enumerations

- `LogLevel`: Defines available logging levels (Debug, Info, Warn, Error).
- `FeatureKey`: Unique identifiers for features that consume credits (`src/lib/credits/feature-config.ts`).
- `BillingPeriod`: Intervals for subscription billing (Monthly, Yearly).

## Personas / Actors

- **End User**: Consumes AI features, manages their own profile and credits.
- **Administrator**: Manages the platform, monitors usage, and handles user support.
- **System/Agent**: Automated processes or AI agents performing tasks on behalf of users or the system.

## Domain Rules & Invariants

- **Credit Balance**: A user cannot perform a credit-consuming action if their balance is insufficient, unless they are in an "unlimited" tier.
- **Admin Permissions**: Only users with the `admin` role or specific metadata in Clerk can access `/admin` routes.
- **Data Integrity**: All database updates must be performed through Prisma to ensure type safety and schema compliance.
