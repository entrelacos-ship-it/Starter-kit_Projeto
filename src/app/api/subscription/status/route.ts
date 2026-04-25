import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { withApiLogging } from '@/lib/logging/api';

async function handleSubscriptionStatus() {
  try {
    const { userId } = await auth();
    if (!userId)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const creditBalance = await db.creditBalance.findUnique({
      where: { clerkUserId: userId },
    });

    if (
      creditBalance?.stripeSubscriptionId &&
      creditBalance?.subscriptionStatus
    ) {
      const isActive = creditBalance.subscriptionStatus === 'active';
      if (isActive) {
        const plan = await db.plan.findFirst({
          where: {
            OR: [
              { stripePriceIdMonthly: creditBalance.stripePriceId },
              { stripePriceIdYearly: creditBalance.stripePriceId },
            ],
          },
          orderBy: { sortOrder: 'asc' },
        });
        const billingPeriod =
          plan?.stripePriceIdYearly === creditBalance.stripePriceId
            ? 'anual'
            : plan?.stripePriceIdMonthly === creditBalance.stripePriceId
              ? 'mensal'
              : null;
        return NextResponse.json({
          isActive: true,
          plan: plan?.id ?? creditBalance.stripePriceId,
          planName: plan?.name ?? null,
          billingPeriod,
          billingSource: 'stripe',
          cancellationScheduled: creditBalance.cancellationScheduled ?? false,
          cancellationDate:
            creditBalance.cancellationDate?.toISOString() ?? null,
        });
      }
      return NextResponse.json({
        isActive: false,
        subscriptionStatus: creditBalance.subscriptionStatus,
        billingSource: 'stripe',
        cancellationScheduled: creditBalance.cancellationScheduled ?? false,
        cancellationDate: creditBalance.cancellationDate?.toISOString() ?? null,
      });
    }

    const latest = await db.subscriptionEvent.findFirst({
      where: { clerkUserId: userId },
      orderBy: { occurredAt: 'desc' },
      select: { status: true, planKey: true },
    });
    if (latest && latest.status === 'active') {
      return NextResponse.json({
        isActive: true,
        plan: latest.planKey ?? null,
        cancellationScheduled: false,
        cancellationDate: null,
      });
    }
    return NextResponse.json({
      isActive: false,
      cancellationScheduled: false,
      cancellationDate: null,
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to resolve subscription status' },
      { status: 500 }
    );
  }
}

export const GET = withApiLogging(handleSubscriptionStatus, {
  method: 'GET',
  route: '/api/subscription/status',
  feature: 'subscription',
});
