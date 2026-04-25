# Plano: Stripe-Only Plans

## Objetivo

Remover integração de billing do Clerk e fazer todos os planos usarem Stripe exclusivamente.

## Fase 1: Database/Prisma

- [ ] Remover coluna `billingSource` da tabela Plan (ou fixar como 'stripe')
- [ ] Remover colunas `clerkId`, `clerkName` da tabela Plan
- [ ] Executar migration

## Fase 2: API de Planos

- [ ] Atualizar `src/app/api/admin/plans/` - criação/edição apenas Stripe
- [ ] Atualizar `src/app/api/public/plans/` - retornar apenas planos Stripe
- [ ] Remover lógica de Clerk dos endpoints

## Fase 3: Checkout Stripe

- [ ] Garantir `src/app/api/stripe/checkout/` funcionando
- [ ] Testar fluxo de compra

## Fase 4: Frontend Admin

- [ ] Atualizar `src/app/admin/settings/plans/` - remover opção Clerk
- [ ] Atualizar `src/components/admin/plans/*` - remover campos Clerk
- [ ] Atualizar validação no formulário de criação

## Fase 5: Sync

- [ ] Atualizar/remover `src/app/api/admin/plans/sync/` (Clerk sync)
- [ ] Implementar sync com Stripe se necessário

## Fase 6: Cleanup

- [ ] Remover código morto relacionado a Clerk billing
- [ ] Limpar imports e tipos não usados

## Status

- Fase atual: Planeamento
