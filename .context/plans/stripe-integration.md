---
status: filled
generated: 2026-02-19
agents:
  - type: 'code-reviewer'
    role: 'Review code changes for quality, style, and best practices'
  - type: 'bug-fixer'
    role: 'Analyze bug reports and error messages'
  - type: 'feature-developer'
    role: 'Implement new features according to specifications'
  - type: 'refactoring-specialist'
    role: 'Identify code smells and improvement opportunities'
  - type: 'test-writer'
    role: 'Write comprehensive unit and integration tests'
  - type: 'documentation-writer'
    role: 'Create clear, comprehensive documentation'
  - type: 'performance-optimizer'
    role: 'Identify performance bottlenecks'
  - type: 'security-auditor'
    role: 'Identify security vulnerabilities'
  - type: 'frontend-specialist'
    role: 'Design and implement user interfaces'
  - type: 'architect-specialist'
    role: 'Design overall system architecture and patterns'
  - type: 'devops-specialist'
    role: 'Design and maintain CI/CD pipelines'
docs:
  - 'project-overview.md'
  - 'architecture.md'
  - 'development-workflow.md'
  - 'testing-strategy.md'
  - 'glossary.md'
  - 'security.md'
  - 'tooling.md'
phases:
  - id: 'phase-1'
    name: 'Discovery & Alignment'
    prevc: 'P'
    agent: 'architect-specialist'
  - id: 'phase-2'
    name: 'Implementation & Iteration'
    prevc: 'E'
    agent: 'feature-developer'
  - id: 'phase-3'
    name: 'Validation & Handoff'
    prevc: 'V'
    agent: 'test-writer'
---

# Integração Stripe para Recebimento Internacional Plan

> Implementar integração com Stripe no starter kit para permitir recebimento em dólar de usuários de diferentes países, resolvendo problema de suporte do Clerk para o Brasil.

## Task Snapshot

- **Primary goal:** Adicionar integração com Stripe como provedor de pagamento alternativo ao Clerk, permitindo que usuários do Brasil e outros países recebam pagamentos em dólar sem dependência do Clerk.
- **Success signal:** Usuários podem se cadastrar, selecionar planos e pagar usando Stripe; sistema de créditos funciona corretamente após pagamento; webhook do Stripe atualiza status de assinatura.
- **Key references:**
  - [Documentation Index](../docs/README.md)
  - [Agent Handbook](../agents/README.md)
  - [Plans Index](./README.md)

## Codebase Context

- **Total files analyzed:** 232
- **Total symbols discovered:** 1517
- **Architecture layers:** Config, Utils, Controllers, Components, Repositories, Models
- **Entry points:** src\lib\storage\index.ts, src\components\plans\index.ts, src\components\ai-chat\index.ts (+2 more)

### Key Components

**Core Classes:**

- `ApiError` — src\lib\api-client.ts:6
- `VercelBlobStorage` — src\lib\storage\vercel-blob.ts:7
- `ReplitAppStorage` — src\lib\storage\replit.ts:8
- `InsufficientCreditsError` — src\lib\credits\errors.ts:1
- `PrismaClient` — prisma\generated\client\index.d.ts:88

**Key Interfaces:**

- `UsageData` — src\hooks\use-usage.ts:6
- `SubscriptionStatus` — src\hooks\use-subscription.ts:6
- `Plan` — src\hooks\use-admin-plans.ts:7
- `ClerkPlansResponse` — src\hooks\use-admin-plans.ts:37

## Problem Statement

Usuários de países como o Brasil não conseguem utilizar o Clerk para pagamentos pois o Clerk não oferece suporte para esses países. O Stripe possui suporte global mais amplo e permite recebimento em dólar de usuários de diferentes países.

## Solution Overview

Substituir a integração de pagamentos do Clerk por Stripe, mantendo a autenticação do Clerk (ou tornando-a opcional), e implementar:

1. Checkout do Stripe para seleção de planos
2. Webhook do Stripe para sincronização de status de assinatura
3. Portal do cliente Stripe para gerenciamento de assinaturas
4. Sistema de créditos integrado com pagamentos Stripe

## Agent Lineup

| Agent                | Role in this plan                                  | Playbook                                                  | First responsibility focus                                                 |
| -------------------- | -------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------------------- |
| Architect Specialist | Design overall system architecture and patterns    | [Architect Specialist](../agents/architect-specialist.md) | Design Stripe integration architecture, define data models, API boundaries |
| Feature Developer    | Implement new features according to specifications | [Feature Developer](../agents/feature-developer.md)       | Implement Stripe API routes, webhooks, checkout flows                      |
| Frontend Specialist  | Design and implement user interfaces               | [Frontend Specialist](../agents/frontend-specialist.md)   | Create payment UI components, pricing page updates                         |
| Test Writer          | Write comprehensive unit and integration tests     | [Test Writer](../agents/test-writer.md)                   | Write tests for Stripe webhook handlers, payment flows                     |
| Security Auditor     | Identify security vulnerabilities                  | [Security Auditor](../agents/security-auditor.md)         | Review Stripe secret keys handling, webhook signature verification         |
| Documentation Writer | Create clear, comprehensive documentation          | [Documentation Writer](../agents/documentation-writer.md) | Document Stripe setup, environment variables, integration guide            |

## Documentation Touchpoints

| Guide                        | File                                                       | Primary Inputs                                          |
| ---------------------------- | ---------------------------------------------------------- | ------------------------------------------------------- |
| Project Overview             | [project-overview.md](../docs/project-overview.md)         | Add Stripe as payment provider option                   |
| Architecture Notes           | [architecture.md](../docs/architecture.md)                 | Document Stripe integration architecture, data flow     |
| Development Workflow         | [development-workflow.md](../docs/development-workflow.md) | Update branching for payment feature                    |
| Testing Strategy             | [testing-strategy.md](../docs/testing-strategy.md)         | Add Stripe test scenarios                               |
| Glossary & Domain Concepts   | [glossary.md](../docs/glossary.md)                         | Add Stripe-related terms                                |
| Security & Compliance Notes  | [security.md](../docs/security.md)                         | Document Stripe security best practices, PCI compliance |
| Tooling & Productivity Guide | [tooling.md](../docs/tooling.md)                           | Document Stripe CLI for local development               |

## Risk Assessment

Identify potential blockers, dependencies, and mitigation strategies before beginning work.

### Identified Risks

| Risk                             | Probability | Impact | Mitigation Strategy                             | Owner (Agent)          |
| -------------------------------- | ----------- | ------ | ----------------------------------------------- | ---------------------- |
| Stripe webhook delivery failures | Medium      | High   | Implement retry logic, idempotency checks       | `feature-developer`    |
| Breaking changes in Stripe API   | Low         | Medium | Pin Stripe SDK version, monitor updates         | `architect-specialist` |
| Migration from Clerk payments    | High        | High   | Support both Clerk and Stripe during transition | `feature-developer`    |
| PCI compliance requirements      | Medium      | Medium | Use Stripe Elements, never store card data      | `security-auditor`     |

### Dependencies

- **Internal:** Clerk authentication (remains for auth, payments replaced by Stripe)
- **External:** Stripe account, Stripe API keys, Stripe CLI for local dev
- **Technical:** Next.js 14+, Prisma, existing credit system hooks

### Assumptions

- Clerk will continue to be used for authentication
- Existing credit system (src\lib\credits\) will be reused
- Current plan structure in Prisma will be extended, not replaced
- Webhook handling follows existing pattern (src\app\api\webhooks\)

## Scope Definition

### In Scope

- Stripe Checkout integration for subscription plans
- Stripe Customer Portal for subscription management
- Stripe Webhook handlers for subscription events
- Environment variable configuration for Stripe keys
- Frontend components for payment flow
- Documentation for Stripe integration setup

### Out of Scope

- Clerk payment migration (only new Stripe subscriptions)
- Refund processing UI (handled in Stripe Dashboard)
- Multi-currency pricing configuration (out of scope, USD only initially)
- Subscription pause/cancel features (Stripe Dashboard)

## Resource Estimation

### Time Allocation

| Phase                    | Estimated Effort | Calendar Time | Team Size  |
| ------------------------ | ---------------- | ------------- | ---------- |
| Phase 1 - Discovery      | 1 day            | 2 days        | 1 person   |
| Phase 2 - Implementation | 3-4 days         | 1 week        | 1-2 people |
| Phase 3 - Validation     | 1 day            | 2 days        | 1 person   |
| **Total**                | **5-6 days**     | **~10 days**  | **-**      |

### Required Skills

- Stripe API and webhook handling
- Next.js API routes
- TypeScript
- Prisma schema updates
- React components

### Resource Availability

- **Available:** Feature Developer, Frontend Specialist, Test Writer
- **Blocked:** None
- **Escalation:** Project maintainer for API key access

## Working Phases

### Phase 1 — Discovery & Alignment

> **Primary Agent:** `architect-specialist` - [Playbook](../agents/architect-specialist.md)

**Objective:** Define Stripe integration architecture, identify required changes to existing codebase, and create technical specification.

**Tasks**

| #   | Task                                   | Agent                  | Status  | Deliverable                                                 |
| --- | -------------------------------------- | ---------------------- | ------- | ----------------------------------------------------------- |
| 1.1 | Analyze existing Clerk payment flow    | `architect-specialist` | pending | Document current payment flow in src\app\api\subscription\  |
| 1.2 | Design Stripe integration architecture | `architect-specialist` | pending | ADR document for Stripe integration                         |
| 1.3 | Define Prisma schema changes           | `architect-specialist` | pending | Schema migration plan for Stripe customer IDs               |
| 1.4 | Map API route structure                | `architect-specialist` | pending | List of new/modified API routes                             |
| 1.5 | Identify reusable components           | `architect-specialist` | pending | Component list for payment UI                               |

**Commit Checkpoint**

- After completing this phase, capture the agreed context and create a commit:
- `git commit -m "chore(plan): complete phase 1 discovery for Stripe integration"`

---

### Phase 2 — Implementation & Iteration

> **Primary Agent:** `feature-developer` - [Playbook](../agents/feature-developer.md)

**Objective:** Implement Stripe integration including API routes, webhooks, and frontend components.

**Tasks**

| #   | Task                                        | Agent                 | Status  | Deliverable                                          |
| --- | ------------------------------------------- | --------------------- | ------- | ---------------------------------------------------- |
| 2.1 | Set up Stripe SDK and environment variables | `feature-developer`   | pending | src\lib\stripe\index.ts, .env.example updates        |
| 2.2 | Create Stripe checkout API route            | `feature-developer`   | pending | src\app\api\stripe\checkout\route.ts                 |
| 2.3 | Create Stripe webhook handler               | `feature-developer`   | pending | src\app\api\stripe\webhook\route.ts                  |
| 2.4 | Create customer portal API route            | `feature-developer`   | pending | src\app\api\stripe\portal\route.ts                   |
| 2.5 | Update Prisma schema                        | `feature-developer`   | pending | Migration for stripeCustomerId, stripeSubscriptionId |
| 2.6 | Build payment UI components                 | `frontend-specialist` | pending | src\components\billing\stripe-checkout.tsx           |
| 2.7 | Update pricing page                         | `frontend-specialist` | pending | src\app\subscribe\page.tsx updates                   |
| 2.8 | Integrate with existing credit system       | `feature-developer`   | pending | Credit addition on successful payment                |
| 2.9 | Security review                             | `security-auditor`    | pending | Webhook signature verification, key handling         |

**Commit Checkpoint**

- Summarize progress, update cross-links, and create a commit documenting the outcomes of this phase:
- `git commit -m "chore(plan): complete phase 2 implementation for Stripe integration"`

---

### Phase 3 — Validation & Handoff

> **Primary Agent:** `test-writer` - [Playbook](../agents/test-writer.md)

**Objective:** Test Stripe integration, verify webhook handling, and document setup.

**Tasks**

| #   | Task                               | Agent                  | Status  | Deliverable                                |
| --- | ---------------------------------- | ---------------------- | ------- | ------------------------------------------ |
| 3.1 | Write unit tests for Stripe routes | `test-writer`          | pending | Tests for checkout, webhook, portal routes |
| 3.2 | Test webhook handling locally      | `test-writer`          | pending | Stripe CLI webhook forwarding setup        |
| 3.3 | Test full payment flow             | `test-writer`          | pending | E2E test for subscription purchase         |
| 3.4 | Verify credit system integration   | `test-writer`          | pending | Credits added correctly after payment      |
| 3.5 | Update documentation               | `documentation-writer` | pending | docs/stripe-integration.md                 |
| 3.6 | Create environment setup guide     | `documentation-writer` | pending | README section for Stripe keys             |

**Commit Checkpoint**

- Record the validation evidence and create a commit signalling the handoff completion:
- `git commit -m "chore(plan): complete phase 3 validation for Stripe integration"`

## Rollback Plan

Document how to revert changes if issues arise during or after implementation.

### Rollback Triggers

When to initiate rollback:

- Critical bugs affecting payment processing
- Stripe API breaking changes
- Security vulnerabilities introduced
- Data integrity issues with subscriptions

### Rollback Procedures

#### Phase 1 Rollback

- Action: Discard discovery branch, restore previous documentation state
- Data Impact: None (no production changes)
- Estimated Time: < 1 hour

#### Phase 2 Rollback

- Action: Revert commits for API routes, components, and migrations
- Data Impact: Stripe customer data in database will remain (acceptable)
- Estimated Time: 2-4 hours

#### Phase 3 Rollback

- Action: Full deployment rollback to previous version
- Data Impact: Sync Stripe and database states
- Estimated Time: 1-2 hours

### Post-Rollback Actions

1. Document reason for rollback in incident report
2. Notify stakeholders of rollback and impact
3. Schedule post-mortem to analyze failure
4. Update plan with lessons learned before retry

## Evidence & Follow-up

### Artifacts to Collect

- Stripe API route implementations
- Frontend payment components
- Prisma migration files
- Test coverage reports
- Documentation updates

### Success Metrics

- Users can complete Stripe checkout flow
- Webhooks correctly update subscription status
- Credits are added after successful payment
- Customer portal accessible for subscription management
- All tests passing

### Follow-up Actions

| Action                                | Owner (Agent)         | Due              |
| ------------------------------------- | --------------------- | ---------------- |
| Monitor Stripe webhook delivery       | `feature-developer`   | After launch     |
| Update pricing based on user feedback | `frontend-specialist` | Post-launch      |
| Add more payment methods if needed    | `feature-developer`   | Future iteration |
