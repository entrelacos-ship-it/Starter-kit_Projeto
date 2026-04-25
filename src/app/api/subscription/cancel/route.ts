import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { clerkClient } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { stripe } from '@/lib/stripe';
import { withApiLogging } from '@/lib/logging/api';

export const runtime = 'nodejs';

async function handleCancelSubscription() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const creditBalance = await db.creditBalance.findUnique({
      where: { clerkUserId: userId },
    });

    if (!creditBalance) {
      return NextResponse.json(
        { error: 'Usuário não encontrado' },
        { status: 404 }
      );
    }

    if (!creditBalance.stripeSubscriptionId) {
      return NextResponse.json(
        { error: 'Você não possui uma assinatura ativa para cancelar' },
        { status: 400 }
      );
    }

    if (creditBalance.cancellationScheduled) {
      return NextResponse.json(
        {
          error: 'Sua assinatura já está agendada para cancelamento',
          effectiveUntil: creditBalance.cancellationDate,
        },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({
      where: { clerkId: userId },
    });

    const currentPlan = await db.plan.findFirst({
      where: {
        OR: [
          { stripePriceIdMonthly: creditBalance.stripePriceId },
          { stripePriceIdYearly: creditBalance.stripePriceId },
        ],
      },
    });

    const isFreePlan =
      !currentPlan ||
      currentPlan.name.toLowerCase().includes('free') ||
      currentPlan.name.toLowerCase().includes('gratuito');

    if (isFreePlan) {
      return NextResponse.json(
        { error: 'Você não possui uma assinatura ativa para cancelar' },
        { status: 400 }
      );
    }

    const isYearly = creditBalance.stripePriceId
      ? currentPlan?.stripePriceIdYearly === creditBalance.stripePriceId
      : false;
    const billingPeriod = isYearly ? 'anual' : 'mensal';

    try {
      const subscription = await stripe.subscriptions.retrieve(
        creditBalance.stripeSubscriptionId
      );

      const currentPeriodEnd =
        subscription.items?.data?.[0]?.current_period_end;

      if (!currentPeriodEnd) {
        const cancelAt = subscription.cancel_at;
        if (cancelAt) {
          return NextResponse.json(
            { error: 'Sua assinatura já está agendada para cancelamento' },
            { status: 400 }
          );
        }
        return NextResponse.json(
          { error: 'Não foi possível obter a data de término do período' },
          { status: 400 }
        );
      }

      await stripe.subscriptions.update(creditBalance.stripeSubscriptionId, {
        cancel_at_period_end: true,
      });

      const clerk = await clerkClient();
      const clerkUser = await clerk.users.getUser(userId);
      await clerk.users.updateUser(userId, {
        publicMetadata: {
          ...clerkUser.publicMetadata,
          subscriptionPlan: 'free',
          subscriptionCanceled: true,
          subscriptionCanceledAt: new Date().toISOString(),
          subscriptionEffectiveUntil: new Date(
            currentPeriodEnd * 1000
          ).toISOString(),
        },
      });

      await db.creditBalance.update({
        where: { id: creditBalance.id },
        data: {
          cancellationScheduled: true,
          cancellationDate: new Date(currentPeriodEnd * 1000),
        },
      });

      await db.subscriptionEvent.create({
        data: {
          clerkUserId: userId,
          userId: user?.id,
          status: 'CANCELLED',
          eventType: 'SUBSCRIPTION_CANCEL_SCHEDULED',
          metadata: {
            cancelledAt: new Date().toISOString(),
            effectiveUntil: new Date(currentPeriodEnd * 1000).toISOString(),
            previousPlan: currentPlan?.name || '',
            billingPeriod,
            stripeSubscriptionId: creditBalance.stripeSubscriptionId,
          },
        },
      });

      return NextResponse.json({
        success: true,
        message: 'Assinatura cancelada com sucesso',
        effectiveUntil: new Date(currentPeriodEnd * 1000).toISOString(),
        billingPeriod,
      });
    } catch (stripeError) {
      console.error('[Cancel] Stripe error:', stripeError);
      return NextResponse.json(
        { error: 'Erro ao cancelar a assinatura no provedor de pagamento' },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error('[Cancel] Error:', error);
    return NextResponse.json(
      { error: 'Erro ao cancelar assinatura' },
      { status: 500 }
    );
  }
}

export const POST = withApiLogging(handleCancelSubscription, {
  method: 'POST',
  route: '/api/subscription/cancel',
  feature: 'subscription',
});
