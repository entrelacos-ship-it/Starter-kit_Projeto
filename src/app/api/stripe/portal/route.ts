import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { createStripeCustomerPortalSession } from '@/lib/stripe';
import { withApiLogging } from '@/lib/logging/api';

export const runtime = 'nodejs';

async function handleCreatePortalSession() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const creditBalance = await db.creditBalance.findUnique({
      where: { clerkUserId: userId },
    });

    if (!creditBalance?.stripeCustomerId) {
      return NextResponse.json(
        { error: 'No Stripe customer found' },
        { status: 400 }
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000';
    const returnUrl = `${baseUrl}/billing`;

    const session = await createStripeCustomerPortalSession({
      customerId: creditBalance.stripeCustomerId,
      returnUrl,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Stripe portal error:', error);
    return NextResponse.json(
      { error: 'Failed to create portal session' },
      { status: 500 }
    );
  }
}

export const POST = withApiLogging(handleCreatePortalSession, {
  method: 'POST',
  route: '/api/stripe/portal',
  feature: 'billing',
});
