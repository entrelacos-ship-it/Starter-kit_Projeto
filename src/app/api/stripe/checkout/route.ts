import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { getStripeCustomerId, createStripeCheckoutSession } from '@/lib/stripe';
import { withApiLogging } from '@/lib/logging/api';

export const runtime = 'nodejs';

async function handleCreateCheckoutSession(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { priceId } = body as { priceId?: string; planId?: string };

    if (!priceId) {
      return NextResponse.json(
        { error: 'Price ID is required' },
        { status: 400 }
      );
    }

    console.log(
      `[Stripe Checkout] Creating checkout for user: ${userId}, priceId: ${priceId}`
    );

    const user = await db.user.findUnique({
      where: { clerkId: userId },
      include: { creditBalance: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    console.log(
      `[Stripe Checkout] User found: ${user.email}, creditBalance:`,
      user.creditBalance
    );

    const userEmail = user.email ?? `${userId}@users.clerk.dev`;
    const userName = user.name ?? undefined;

    let stripeCustomerId = user.creditBalance?.stripeCustomerId ?? null;
    console.log(
      `[Stripe Checkout] Existing stripeCustomerId: ${stripeCustomerId}`
    );

    if (!stripeCustomerId) {
      stripeCustomerId = await getStripeCustomerId(userEmail, userName);
      console.log(
        `[Stripe Checkout] Created new stripeCustomerId: ${stripeCustomerId}`
      );

      if (user.creditBalance) {
        console.log(
          `[Stripe Checkout] Updating existing creditBalance with stripeCustomerId`
        );
        await db.creditBalance.update({
          where: { clerkUserId: userId },
          data: { stripeCustomerId },
        });
      } else {
        console.log(
          `[Stripe Checkout] Creating new creditBalance with stripeCustomerId`
        );
        await db.creditBalance.create({
          data: {
            clerkUserId: userId,
            userId: user.id,
            stripeCustomerId,
            creditsRemaining: 0,
          },
        });
      }
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000';
    const successUrl = `${baseUrl}/billing?session_id={CHECKOUT_SESSION_ID}&success=true`;
    const cancelUrl = `${baseUrl}/billing?canceled=true`;

    const session = await createStripeCheckoutSession({
      customerId: stripeCustomerId,
      priceId,
      successUrl,
      cancelUrl,
      mode: 'subscription',
    });

    if (!session.url) {
      return NextResponse.json(
        { error: 'Failed to create checkout session' },
        { status: 500 }
      );
    }

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Stripe checkout error:', error);
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}

export const POST = withApiLogging(handleCreateCheckoutSession, {
  method: 'POST',
  route: '/api/stripe/checkout',
  feature: 'billing',
});
