import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { isAdmin } from '@/lib/admin-utils';
import { db } from '@/lib/db';
import { Prisma } from '../../../../../prisma/generated/client';
import { withApiLogging } from '@/lib/logging/api';

function normalizeFeatures(features: unknown) {
  if (!Array.isArray(features)) return null;
  const cleaned = features
    .map((item) => {
      if (typeof item !== 'object' || item === null) return null;
      const typedItem = item as Record<string, unknown>;
      const name = 'name' in typedItem ? String(typedItem.name).trim() : '';
      if (!name) return null;
      return {
        name,
        description:
          (typeof typedItem.description === 'string'
            ? typedItem.description
            : ''
          ).trim() || null,
        included: Boolean(typedItem.included ?? true),
      };
    })
    .filter(Boolean);
  return cleaned.length > 0 ? cleaned : null;
}

function normalizeCtaType(value: unknown) {
  const normalized = typeof value === 'string' ? value.toLowerCase() : '';
  return normalized === 'contact' ? 'contact' : 'checkout';
}

function toCents(value: unknown) {
  if (value == null) return null;
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.max(0, Math.round(value));
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const parsed = Number.parseFloat(trimmed.replace(',', '.'));
    if (!Number.isFinite(parsed)) return null;
    return Math.max(0, Math.round(parsed * 100));
  }
  return null;
}

async function handleAdminPlansGet() {
  const { userId } = await auth();
  if (!userId || !(await isAdmin(userId))) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  const plans = await db.plan.findMany({ orderBy: { sortOrder: 'asc' } });
  return NextResponse.json({
    plans: plans.map((p) => ({
      id: p.id,
      clerkId: p.clerkId ?? null,
      clerkName: p.clerkName ?? null,
      billingSource: p.billingSource ?? 'stripe',
      name: p.name,
      credits: p.credits,
      active: p.active,
      sortOrder: p.sortOrder ?? 0,
      currency: p.currency || null,
      priceMonthlyCents: p.priceMonthlyCents ?? null,
      priceYearlyCents: p.priceYearlyCents ?? null,
      description: p.description ?? null,
      features: p.features ?? null,
      badge: p.badge ?? null,
      highlight: p.highlight ?? null,
      ctaType: p.ctaType ?? null,
      ctaLabel: p.ctaLabel ?? null,
      ctaUrl: p.ctaUrl ?? null,
      stripePriceIdMonthly: p.stripePriceIdMonthly ?? null,
      stripePriceIdYearly: p.stripePriceIdYearly ?? null,
    })),
  });
}

// Clerk may return cplan_* ids, slugs, or other identifiers; only reject blank/whitespace values.

async function handleAdminPlansPost(req: Request) {
  const { userId } = await auth();
  if (!userId || !(await isAdmin(userId))) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  try {
    const body = (await req.json().catch(() => ({}))) as {
      name?: string;
      credits?: number;
      active?: boolean;
      clerkId?: string | null;
      clerkName?: string | null;
      billingSource?: string | null;
      currency?: string | null;
      priceMonthlyCents?: number | null | string;
      priceYearlyCents?: number | null | string;
      description?: string | null;
      features?: unknown;
      badge?: string | null;
      highlight?: boolean | null;
      ctaType?: string | null;
      ctaLabel?: string | null;
      ctaUrl?: string | null;
      sortOrder?: number | null;
      stripePriceIdMonthly?: string | null;
      stripePriceIdYearly?: string | null;
    };
    const name = (body.name || '').trim();
    const credits = Math.max(0, Math.floor(Number(body.credits ?? 0)));
    const active = body.active !== undefined ? Boolean(body.active) : true;
    if (!name)
      return NextResponse.json(
        { error: 'Nome é obrigatório' },
        { status: 400 }
      );
    try {
      const normalizedFeatures = normalizeFeatures(body.features);
      const ctaType = normalizeCtaType(body.ctaType);
      const billingSource =
        body.billingSource === 'manual' ? 'manual' : 'stripe';
      const data: Prisma.PlanCreateInput = {
        name,
        credits,
        active,
        clerkId:
          body.clerkId != null ? String(body.clerkId).trim() || null : null,
        clerkName:
          body.clerkName != null ? String(body.clerkName).trim() || null : null,
        billingSource,
        sortOrder:
          body.sortOrder != null ? Math.floor(Number(body.sortOrder)) : 0,
        currency: body.currency
          ? String(body.currency).trim().toLowerCase()
          : null,
        priceMonthlyCents: toCents(body.priceMonthlyCents),
        priceYearlyCents: toCents(body.priceYearlyCents),
        description:
          body.description != null
            ? String(body.description).trim() || null
            : null,
        badge: body.badge != null ? String(body.badge).trim() || null : null,
        highlight: body.highlight != null ? Boolean(body.highlight) : undefined,
        ctaType: ctaType,
        ctaLabel:
          body.ctaLabel != null ? String(body.ctaLabel).trim() || null : null,
        ctaUrl: body.ctaUrl != null ? String(body.ctaUrl).trim() || null : null,
        stripePriceIdMonthly:
          body.stripePriceIdMonthly != null
            ? String(body.stripePriceIdMonthly).trim() || null
            : null,
        stripePriceIdYearly:
          body.stripePriceIdYearly != null
            ? String(body.stripePriceIdYearly).trim() || null
            : null,
      };
      if (normalizedFeatures) {
        data.features = normalizedFeatures as Prisma.InputJsonValue;
      } else {
        data.features = Prisma.JsonNull;
      }
      const created = await db.plan.create({ data });
      return NextResponse.json(
        {
          plan: {
            id: created.id,
            clerkId: created.clerkId ?? null,
            clerkName: created.clerkName ?? null,
            billingSource: created.billingSource ?? 'stripe',
            name: created.name,
            credits: created.credits,
            active: created.active,
            sortOrder: created.sortOrder ?? 0,
            currency: created.currency || null,
            priceMonthlyCents: created.priceMonthlyCents ?? null,
            priceYearlyCents: created.priceYearlyCents ?? null,
            description: created.description ?? null,
            features: created.features ?? null,
            badge: created.badge ?? null,
            highlight: created.highlight ?? null,
            ctaType: created.ctaType ?? null,
            ctaLabel: created.ctaLabel ?? null,
            ctaUrl: created.ctaUrl ?? null,
            stripePriceIdMonthly: created.stripePriceIdMonthly ?? null,
            stripePriceIdYearly: created.stripePriceIdYearly ?? null,
          },
        },
        { status: 201 }
      );
    } catch (e: unknown) {
      if (String((e as { code?: string })?.code) === 'P2002') {
        return NextResponse.json(
          { error: 'clerkId já existe' },
          { status: 409 }
        );
      }
      console.error('[admin/plans] create failed', e);
      throw e;
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Falha ao criar plano';
    console.error('[admin/plans] create error', error);
    return NextResponse.json(
      { error: message || 'Falha ao criar plano' },
      { status: 400 }
    );
  }
}

async function findPlanByIdentifier(identifier: string) {
  if (!identifier) return null;
  return db.plan.findUnique({ where: { id: identifier } });
}

async function handleAdminPlansPut(
  _req: Request,
  ctx: { params: Promise<{ clerkId: string }> }
) {
  const { userId } = await auth();
  if (!userId || !(await isAdmin(userId))) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  const params = await ctx.params;
  const identifier = decodeURIComponent(params.clerkId || '');
  try {
    const body = (await _req.json().catch(() => ({}))) as {
      planId?: string;
      name?: string;
      credits?: number;
      active?: boolean;
      clerkId?: string | null;
      clerkName?: string | null;
      billingSource?: string | null;
      currency?: string | null;
      priceMonthlyCents?: number | null | string;
      priceYearlyCents?: number | null | string;
      description?: string | null;
      features?: unknown;
      badge?: string | null;
      highlight?: boolean | null;
      ctaType?: string | null;
      ctaLabel?: string | null;
      ctaUrl?: string | null;
      sortOrder?: number | null;
      stripePriceIdMonthly?: string | null;
      stripePriceIdYearly?: string | null;
    };
    const current = await findPlanByIdentifier(body.planId ?? identifier);
    if (!current)
      return NextResponse.json(
        { error: 'Plano não encontrado' },
        { status: 404 }
      );
    const data: Prisma.PlanUpdateInput = {};
    if (body.name != null) data.name = String(body.name).trim();
    if (body.credits != null)
      data.credits = Math.max(0, Math.floor(Number(body.credits)));
    if (body.active != null) data.active = Boolean(body.active);
    if (body.currency !== undefined)
      data.currency =
        body.currency === null
          ? null
          : String(body.currency).trim().toLowerCase();
    if (body.priceMonthlyCents !== undefined)
      data.priceMonthlyCents =
        body.priceMonthlyCents === null
          ? null
          : toCents(body.priceMonthlyCents);
    if (body.priceYearlyCents !== undefined)
      data.priceYearlyCents =
        body.priceYearlyCents === null ? null : toCents(body.priceYearlyCents);
    if (body.description !== undefined)
      data.description =
        body.description === null
          ? null
          : String(body.description).trim() || null;
    if (body.features !== undefined) {
      const normalized = normalizeFeatures(body.features);
      data.features =
        normalized === null
          ? Prisma.JsonNull
          : (normalized as Prisma.InputJsonValue);
    }
    if (body.badge !== undefined)
      data.badge =
        body.badge === null ? null : String(body.badge).trim() || null;
    if (body.highlight !== undefined) data.highlight = Boolean(body.highlight);
    if (body.ctaType !== undefined)
      data.ctaType = normalizeCtaType(body.ctaType);
    if (body.ctaLabel !== undefined)
      data.ctaLabel =
        body.ctaLabel === null ? null : String(body.ctaLabel).trim() || null;
    if (body.ctaUrl !== undefined)
      data.ctaUrl =
        body.ctaUrl === null ? null : String(body.ctaUrl).trim() || null;
    if (body.clerkId !== undefined)
      data.clerkId =
        body.clerkId === null ? null : String(body.clerkId).trim() || null;
    if (body.clerkName !== undefined)
      data.clerkName =
        body.clerkName === null ? null : String(body.clerkName).trim() || null;
    if (body.billingSource !== undefined)
      data.billingSource =
        body.billingSource === 'manual' ? 'manual' : 'stripe';
    if (body.sortOrder !== undefined)
      data.sortOrder =
        body.sortOrder === null ? 0 : Math.floor(Number(body.sortOrder));
    if (body.stripePriceIdMonthly !== undefined)
      data.stripePriceIdMonthly =
        body.stripePriceIdMonthly === null
          ? null
          : String(body.stripePriceIdMonthly).trim() || null;
    if (body.stripePriceIdYearly !== undefined)
      data.stripePriceIdYearly =
        body.stripePriceIdYearly === null
          ? null
          : String(body.stripePriceIdYearly).trim() || null;
    const updated = await db.plan.update({ where: { id: current.id }, data });
    return NextResponse.json({
      plan: {
        id: updated.id,
        name: updated.name,
        credits: updated.credits,
        active: updated.active,
        sortOrder: updated.sortOrder ?? 0,
      },
    });
  } catch (e: unknown) {
    const errorCode = (e as { code?: string })?.code;
    if (String(errorCode) === 'P2025')
      return NextResponse.json(
        { error: 'Plano não encontrado' },
        { status: 404 }
      );
    if (String(errorCode) === 'P2002')
      return NextResponse.json(
        { error: 'newClerkId já existe' },
        { status: 409 }
      );
    console.error('[admin/plans] update error', e);
    const message = e instanceof Error ? e.message : 'Falha ao atualizar plano';
    return NextResponse.json(
      { error: message || 'Falha ao atualizar plano' },
      { status: 400 }
    );
  }
}

async function handleAdminPlansDelete(
  _req: Request,
  ctx: { params: Promise<{ clerkId: string }> }
) {
  const { userId } = await auth();
  if (!userId || !(await isAdmin(userId))) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  const params = await ctx.params;
  const identifier = decodeURIComponent(params.clerkId || '');
  try {
    const plan = await findPlanByIdentifier(identifier);
    if (!plan)
      return NextResponse.json(
        { error: 'Plano não encontrado' },
        { status: 404 }
      );
    await db.plan.delete({ where: { id: plan.id } });
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    if (String((e as { code?: string })?.code) === 'P2025')
      return NextResponse.json(
        { error: 'Plano não encontrado' },
        { status: 404 }
      );
    return NextResponse.json(
      { error: 'Falha ao remover plano' },
      { status: 400 }
    );
  }
}

export const GET = withApiLogging(handleAdminPlansGet, {
  method: 'GET',
  route: '/api/admin/plans',
  feature: 'admin_plans',
});

export const POST = withApiLogging(handleAdminPlansPost, {
  method: 'POST',
  route: '/api/admin/plans',
  feature: 'admin_plans',
});

export const PUT = withApiLogging(handleAdminPlansPut, {
  method: 'PUT',
  route: '/api/admin/plans',
  feature: 'admin_plans',
});

export const DELETE = withApiLogging(handleAdminPlansDelete, {
  method: 'DELETE',
  route: '/api/admin/plans',
  feature: 'admin_plans',
});
