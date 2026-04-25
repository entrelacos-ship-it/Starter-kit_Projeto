'use client';

import * as React from 'react';
import { SignedIn, SignedOut, SignInButton } from '@clerk/nextjs';
import {
  PlanDisplay,
  PlanPricingSection,
  buildPlanTiers,
} from '@/components/plans';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { api } from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';

type PlanGridProps = {
  plans: PlanDisplay[];
};

export function PlanGrid({ plans }: PlanGridProps) {
  const tiers = buildPlanTiers(plans);
  const { toast } = useToast();
  const [loadingPriceId, setLoadingPriceId] = React.useState<string | null>(
    null
  );

  const handleStripeCheckout = async (priceId: string) => {
    try {
      setLoadingPriceId(priceId);
      const response = (await api.post('/api/stripe/checkout', {
        priceId,
      })) as { url?: string };

      if (response.url) {
        window.location.href = response.url;
      } else {
        throw new Error('Falha ao obter URL de checkout');
      }
    } catch (err) {
      console.error('Stripe error:', err);
      toast({
        title: 'Erro ao iniciar checkout',
        description: 'Tente novamente em instantes.',
        variant: 'destructive',
      });
    } finally {
      setLoadingPriceId(null);
    }
  };

  if (!tiers.length) {
    return (
      <div className="rounded-xl border border-dashed p-8 text-center">
        <p className="text-sm text-muted-foreground mb-2">
          Nenhum plano cadastrado no momento.
        </p>
        <p className="text-xs text-muted-foreground">
          Os planos precisam ser configurados no painel administrador antes de
          ficarem disponíveis para assinatura.
        </p>
      </div>
    );
  }

  return (
    <PlanPricingSection
      layout="compact"
      tiers={tiers}
      title=""
      subtitle=""
      renderAction={({
        tier,
        billingPeriod,
        resolvedPeriod,
        defaultButtonClassName,
        cta,
      }) => {
        if (cta.type === 'contact') {
          if (!cta.url) {
            return (
              <Button disabled className={cn('w-full', defaultButtonClassName)}>
                {cta.label}
              </Button>
            );
          }
          const isExternal = /^https?:/i.test(cta.url);
          return (
            <Button
              asChild
              className={cn(
                'w-full relative transition-all duration-300',
                defaultButtonClassName
              )}
            >
              <a
                href={cta.url}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noreferrer' : undefined}
                className="relative z-10 flex items-center justify-center gap-2"
              >
                {cta.label}
              </a>
            </Button>
          );
        }

        const effectivePeriod = resolvedPeriod ?? null;
        const priceId =
          effectivePeriod === 'yearly'
            ? tier.plan.stripePriceIdYearly
            : effectivePeriod === 'monthly'
              ? tier.plan.stripePriceIdMonthly
              : null;

        const hasPrice = priceId != null;

        if (!hasPrice || !effectivePeriod) {
          return (
            <Button disabled className={cn('w-full', defaultButtonClassName)}>
              {cta.label}
            </Button>
          );
        }

        const buttonLabel = cta.label;

        const isLoading = loadingPriceId === priceId;

        return (
          <>
            <SignedIn>
              <Button
                className={cn(
                  'w-full relative transition-all duration-300',
                  defaultButtonClassName
                )}
                disabled={isLoading}
                onClick={() => handleStripeCheckout(priceId!)}
              >
                {isLoading ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent mr-2" />
                    Carregando...
                  </>
                ) : (
                  buttonLabel
                )}
              </Button>
            </SignedIn>
            <SignedOut>
              <SignInButton
                mode="modal"
                forceRedirectUrl="/subscribe"
                fallbackRedirectUrl="/subscribe"
              >
                <Button
                  className={cn(
                    'w-full relative transition-all duration-300',
                    defaultButtonClassName
                  )}
                >
                  Entre para assinar
                </Button>
              </SignInButton>
            </SignedOut>
          </>
        );
      }}
    />
  );
}
