import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { isAdmin } from '@/lib/admin-utils';
import { db } from '@/lib/db';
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

async function handleAdminPlanUpdate(
  _req: Request,
  ctx: { params: Promise<{ planId: string }> }
) {
  const { userId } = await auth();
  if (!userId || !(await isAdmin(userId))) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  const params = await ctx.params;
  const planId = params.planId;
  try {
    const body = (await _req.json().catch(() => ({}))) as {
      name?: string;
      credits?: number;
      active?: boolean;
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
      stripePriceIdMonthly?: string | null;
      stripePriceIdYearly?: string | null;
    };
    const current = await db.plan.findUnique({ where: { id: planId } });
    if (!current)
      return NextResponse.json(
        { error: 'Plano não encontrado' },
        { status: 404 }
      );
    const data: Record<string, unknown> = {};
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
    if (body.features !== undefined)
      data.features = normalizeFeatures(body.features);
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
    if (body.stripePriceIdMonthly !== undefined)
      data.stripePriceIdMonthly =
        body.stripePriceIdMonthly === null || body.stripePriceIdMonthly === ''
          ? null
          : String(body.stripePriceIdMonthly).trim();
    if (body.stripePriceIdYearly !== undefined)
      data.stripePriceIdYearly =
        body.stripePriceIdYearly === null || body.stripePriceIdYearly === ''
          ? null
          : String(body.stripePriceIdYearly).trim();
    const updated = await db.plan.update({ where: { id: current.id }, data });
    return NextResponse.json({
      plan: {
        id: updated.id,
        name: updated.name,
        credits: updated.credits,
        active: updated.active,
      },
    });
  } catch (e) {
    if (String((e as { code?: string })?.code) === 'P2025')
      return NextResponse.json(
        { error: 'Plano não encontrado' },
        { status: 404 }
      );
    console.error('[admin/plans] update error', e);
    const message = e instanceof Error ? e.message : 'Falha ao atualizar plano';
    return NextResponse.json(
      { error: message || 'Falha ao atualizar plano' },
      { status: 400 }
    );
  }
}

async function handleAdminPlanDelete(
  _req: Request,
  ctx: { params: Promise<{ planId: string }> }
) {
  const { userId } = await auth();
  if (!userId || !(await isAdmin(userId))) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  const params = await ctx.params;
  const planId = params.planId;
  try {
    const plan = await db.plan.findUnique({ where: { id: planId } });
    if (!plan)
      return NextResponse.json(
        { error: 'Plano não encontrado' },
        { status: 404 }
      );
    await db.plan.delete({ where: { id: plan.id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (String((e as { code?: string })?.code) === 'P2025')
      return NextResponse.json(
        { error: 'Plano não encontrado' },
        { status: 404 }
      );
    console.error('[admin/plans] delete error', e);
    const message = e instanceof Error ? e.message : 'Falha ao remover plano';
    return NextResponse.json(
      { error: message || 'Falha ao remover plano' },
      { status: 400 }
    );
  }
}

export const PUT = withApiLogging(handleAdminPlanUpdate, {
  method: 'PUT',
  route: '/api/admin/plans/[planId]',
  feature: 'admin_plans',
});

export const DELETE = withApiLogging(handleAdminPlanDelete, {
  method: 'DELETE',
  route: '/api/admin/plans/[planId]',
  feature: 'admin_plans',
});
