import { NextRequest, NextResponse } from 'next/server';
import { stripe, constructWebhookEvent } from '@/lib/stripe';
import { db } from '@/lib/db';
import { withApiLogging } from '@/lib/logging/api';

export const runtime = 'nodejs';

async function getCreditsFromPriceId(priceId: string): Promise<number | null> {
  if (!priceId) {
    console.log(`[Stripe Webhook] getCreditsFromPriceId: priceId is empty`);
    return null;
  }
  console.log(
    `[Stripe Webhook] getCreditsFromPriceId: searching for priceId: ${priceId}`
  );
  const plan = await db.plan.findFirst({
    where: {
      OR: [{ stripePriceIdMonthly: priceId }, { stripePriceIdYearly: priceId }],
    },
  });
  console.log(`[Stripe Webhook] getCreditsFromPriceId: found plan:`, plan);
  return plan ? Math.max(0, Math.floor(plan.credits)) : null;
}

async function handleWebhook(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json(
      { error: 'Missing stripe-signature header' },
      { status: 400 }
    );
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error('Missing STRIPE_WEBHOOK_SECRET');
    return NextResponse.json(
      { error: 'Webhook secret not configured' },
      { status: 500 }
    );
  }

  let event;
  try {
    event = constructWebhookEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json(
      { error: 'Webhook signature verification failed' },
      { status: 400 }
    );
  }

  try {
    console.log(`[Stripe Webhook] Received event: ${event.type}`);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const customerId = session.customer as string;
        const subscriptionId = session.subscription as string;

        console.log(
          `[Stripe Webhook] checkout.session.completed - customerId: ${customerId}, subscriptionId: ${subscriptionId}`
        );

        if (customerId) {
          const creditBalance = await db.creditBalance.findFirst({
            where: { stripeCustomerId: customerId },
          });

          console.log(`[Stripe Webhook] creditBalance found:`, creditBalance);

          if (creditBalance) {
            let credits: number | null = null;
            if (subscriptionId) {
              console.log(
                `[Stripe Webhook] Retrieving subscription: ${subscriptionId}`
              );
              const subscription =
                await stripe.subscriptions.retrieve(subscriptionId);
              const priceId = subscription.items?.data?.[0]?.price?.id;
              console.log(
                `[Stripe Webhook] priceId from subscription: ${priceId}`
              );
              if (priceId) {
                credits = await getCreditsFromPriceId(priceId);
                console.log(
                  `[Stripe Webhook] credits from priceId: ${credits}`
                );
              }
            }

            console.log(
              `[Stripe Webhook] Updating credits to: ${credits ?? creditBalance.creditsRemaining}`
            );
            await db.creditBalance.update({
              where: { id: creditBalance.id },
              data: {
                stripeSubscriptionId: subscriptionId,
                subscriptionStatus: 'active',
                creditsRemaining: credits ?? creditBalance.creditsRemaining,
              },
            });

            await db.subscriptionEvent.create({
              data: {
                clerkUserId: creditBalance.clerkUserId,
                userId: creditBalance.userId,
                status: 'active',
                eventType: 'stripe_checkout_completed',
                metadata: {
                  customerId,
                  subscriptionId,
                  credits,
                },
              },
            });

            console.log(
              `[Stripe Webhook] ✅ Checkout completed for ${customerId}, credits: ${credits}`
            );
          } else {
            console.log(
              `[Stripe Webhook] ❌ No creditBalance found for customerId: ${customerId}`
            );
          }
        }
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        const customerId = subscription.customer as string;
        const status = subscription.status;
        const priceId = subscription.items?.data?.[0]?.price?.id;

        console.log(
          `[Stripe Webhook] ${event.type} - customerId: ${customerId}, status: ${status}, priceId: ${priceId}`
        );

        const creditBalance = await db.creditBalance.findFirst({
          where: { stripeCustomerId: customerId },
        });

        console.log(`[Stripe Webhook] creditBalance found:`, creditBalance);

        if (creditBalance) {
          let credits: number | null = null;
          if (priceId && status === 'active') {
            credits = await getCreditsFromPriceId(priceId);
            console.log(`[Stripe Webhook] credits calculated: ${credits}`);
          }

          await db.creditBalance.update({
            where: { id: creditBalance.id },
            data: {
              stripeSubscriptionId: subscription.id,
              stripePriceId: priceId,
              subscriptionStatus: status,
              creditsRemaining:
                credits ??
                (status === 'active'
                  ? creditBalance.creditsRemaining
                  : undefined),
            },
          });

          await db.subscriptionEvent.create({
            data: {
              clerkUserId: creditBalance.clerkUserId,
              userId: creditBalance.userId,
              status: status === 'active' ? 'active' : 'inactive',
              eventType: `stripe_${event.type.split('.')[2]}`,
              metadata: {
                subscriptionId: subscription.id,
                status,
                priceId,
                credits,
              },
            },
          });

          console.log(
            `[Stripe Webhook] ✅ Subscription ${event.type} for ${customerId}, status: ${status}, credits: ${credits}`
          );
        } else {
          console.log(
            `[Stripe Webhook] ❌ No creditBalance found for customerId: ${customerId}`
          );
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const customerId = subscription.customer as string;

        console.log(
          `[Stripe Webhook] customer.subscription.deleted - customerId: ${customerId}`
        );

        const creditBalance = await db.creditBalance.findFirst({
          where: { stripeCustomerId: customerId },
        });

        if (creditBalance) {
          const freePlan = await db.plan.findFirst({
            where: {
              OR: [
                { name: { contains: 'free', mode: 'insensitive' } },
                { name: { contains: 'gratuito', mode: 'insensitive' } },
              ],
              active: true,
            },
            orderBy: { credits: 'asc' },
          });

          const freeCredits = freePlan
            ? Math.max(0, Math.floor(freePlan.credits))
            : 0;

          await db.creditBalance.update({
            where: { id: creditBalance.id },
            data: {
              stripeSubscriptionId: null,
              stripePriceId: null,
              subscriptionStatus: 'canceled',
              creditsRemaining: freeCredits,
              cancellationScheduled: false,
              cancellationDate: null,
            },
          });

          await db.subscriptionEvent.create({
            data: {
              clerkUserId: creditBalance.clerkUserId,
              userId: creditBalance.userId,
              status: 'CANCELED',
              eventType: 'stripe_subscription_deleted',
              metadata: {
                subscriptionId: subscription.id,
              },
            },
          });

          console.log(
            `[Stripe Webhook] Subscription deleted for ${customerId}, credits reset to ${freeCredits}`
          );
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object;
        const customerId = invoice.customer as string;

        const creditBalance = await db.creditBalance.findFirst({
          where: { stripeCustomerId: customerId },
        });

        if (creditBalance) {
          await db.creditBalance.update({
            where: { id: creditBalance.id },
            data: {
              subscriptionStatus: 'active',
              lastSyncedAt: new Date(),
            },
          });
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        const customerId = invoice.customer as string;

        const creditBalance = await db.creditBalance.findFirst({
          where: { stripeCustomerId: customerId },
        });

        if (creditBalance) {
          await db.creditBalance.update({
            where: { id: creditBalance.id },
            data: {
              subscriptionStatus: 'past_due',
            },
          });

          await db.subscriptionEvent.create({
            data: {
              clerkUserId: creditBalance.clerkUserId,
              userId: creditBalance.userId,
              status: 'past_due',
              eventType: 'stripe_payment_failed',
              metadata: {
                invoiceId: invoice.id,
              },
            },
          });
        }
        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object;
        const customerId = charge.customer as string;

        console.log(
          `[Stripe Webhook] charge.refunded - customerId: ${customerId}, amount: ${charge.amount_refunded}`
        );

        const creditBalance = await db.creditBalance.findFirst({
          where: { stripeCustomerId: customerId },
        });

        if (creditBalance) {
          const freePlan = await db.plan.findFirst({
            where: {
              OR: [
                { name: { contains: 'free', mode: 'insensitive' } },
                { name: { contains: 'gratuito', mode: 'insensitive' } },
              ],
              active: true,
            },
            orderBy: { credits: 'asc' },
          });

          const freeCredits = freePlan
            ? Math.max(0, Math.floor(freePlan.credits))
            : 0;

          await db.creditBalance.update({
            where: { id: creditBalance.id },
            data: {
              subscriptionStatus: 'refunded',
              creditsRemaining: freeCredits,
              stripeSubscriptionId: null,
              stripePriceId: null,
              cancellationScheduled: false,
              cancellationDate: null,
            },
          });

          await db.subscriptionEvent.create({
            data: {
              clerkUserId: creditBalance.clerkUserId,
              userId: creditBalance.userId,
              status: 'REFUNDED',
              eventType: 'stripe_charge_refunded',
              metadata: {
                chargeId: charge.id,
                amountRefunded: charge.amount_refunded,
              },
            },
          });

          console.log(
            `[Stripe Webhook] Refund processed for ${customerId}, credits reset to ${freeCredits}`
          );
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

export const POST = withApiLogging(handleWebhook, {
  method: 'POST',
  route: '/api/stripe/webhook',
  feature: 'billing',
});
