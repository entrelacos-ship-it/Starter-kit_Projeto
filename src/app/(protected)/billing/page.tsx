'use client';

import { useUser } from '@clerk/nextjs';
import { useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CreditStatus } from '@/components/credits/credit-status';
import { PlanGrid } from '@/components/billing/plan-grid';
import { CancelSubscriptionDialog } from '@/components/billing/cancel-subscription-dialog';
import { usePublicPlans } from '@/hooks/use-public-plans';
import { Skeleton } from '@/components/ui/skeleton';
import { useCredits } from '@/hooks/use-credits';
import { useSetPageMetadata } from '@/contexts/page-metadata';
import { CreditCard, Crown } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

interface SubscriptionStatus {
  isActive: boolean;
  plan?: string | null;
  planName?: string | null;
  billingSource?: string;
  billingPeriod?: 'mensal' | 'anual' | null;
  cancellationScheduled?: boolean;
  cancellationDate?: string | null;
}

export default function BillingPage() {
  const { user, isLoaded } = useUser();
  const { credits, isLoading } = useCredits();
  const { data: plansData, isLoading: isLoadingPlans } = usePublicPlans();

  const { data: subscriptionStatus } = useQuery<SubscriptionStatus>({
    queryKey: ['subscription-status'],
    queryFn: () => api.get('/api/subscription/status'),
    enabled: isLoaded && !!user,
  });

  useSetPageMetadata({
    title: 'Cobrança e Assinatura',
    description: 'Gerencie seus créditos, plano e histórico de uso',
    breadcrumbs: [
      { label: 'Início', href: '/dashboard' },
      { label: 'Cobrança' },
    ],
  });

  const currentPlan = useMemo(() => {
    if (!subscriptionStatus?.isActive || !subscriptionStatus?.plan) return null;
    const plan = plansData?.plans?.find(
      (p) => p.id === subscriptionStatus.plan
    );
    return (
      plan || { name: subscriptionStatus.planName || subscriptionStatus.plan }
    );
  }, [subscriptionStatus, plansData]);

  const billingPeriod = useMemo(() => {
    if (!subscriptionStatus?.plan || !plansData?.plans) return null;
    const plan = plansData.plans.find((p) => p.id === subscriptionStatus.plan);
    if (!plan) return null;
    return plan.stripePriceIdYearly ? 'anual' : 'mensal';
  }, [subscriptionStatus, plansData]);

  if (!isLoaded || !user || isLoading || isLoadingPlans) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-6 md:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {currentPlan && (
        <Card className="border-primary/50 bg-primary/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-primary" />
                  Minha Assinatura
                  {subscriptionStatus?.cancellationScheduled ? (
                    <span className="ml-2 inline-flex items-center rounded-md bg-red-50 px-2 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/20 dark:bg-red-950/30 dark:text-red-400">
                      Cancelamento Agendado
                    </span>
                  ) : (
                    <span className="ml-2 inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20 dark:bg-green-950/30 dark:text-green-400">
                      Ativo
                    </span>
                  )}
                </CardTitle>
                <CardDescription className="mt-1">
                  Detalhes do seu plano atual
                </CardDescription>
              </div>
              <CancelSubscriptionDialog
                planName={currentPlan.name}
                effectiveUntil={subscriptionStatus?.cancellationDate}
                isCancellationScheduled={
                  subscriptionStatus?.cancellationScheduled
                }
                billingPeriod={billingPeriod}
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Plano</p>
              <p className="text-2xl font-bold">{currentPlan.name}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {!currentPlan && subscriptionStatus?.isActive === false && (
        <Card className="border-orange-500/50 bg-orange-500/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-orange-500" />
              Sem Assinatura Ativa
            </CardTitle>
            <CardDescription>
              Escolha um plano abaixo para começar a usar todos os recursos
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {currentPlan &&
        subscriptionStatus?.cancellationScheduled &&
        subscriptionStatus?.cancellationDate &&
        new Date(subscriptionStatus.cancellationDate) < new Date() && (
          <Card className="border-orange-500/50 bg-orange-500/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-orange-500" />
                Sem Assinatura Ativa
              </CardTitle>
              <CardDescription>
                Sua assinatura foi cancelada. Escolha um plano abaixo para
                continuar usando todos os recursos.
              </CardDescription>
            </CardHeader>
          </Card>
        )}

      <Tabs defaultValue="plans" className="space-y-6">
        <TabsList>
          <TabsTrigger value="plans">Planos</TabsTrigger>
          <TabsTrigger value="usage">Status dos Créditos</TabsTrigger>
        </TabsList>

        <TabsContent value="plans" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                {currentPlan ? 'Alterar Plano' : 'Escolha Seu Plano'}
              </CardTitle>
              <CardDescription>
                {currentPlan
                  ? 'Faça upgrade ou downgrade do seu plano atual'
                  : 'Selecione o plano que melhor se adequa às suas necessidades'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PlanGrid plans={plansData?.plans || []} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="usage" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Status dos Créditos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <CreditStatus showUpgradeButton={credits?.isLow} />

              {credits?.isLow && (
                <div className="bg-orange-50 dark:bg-orange-950/20 p-3 rounded-lg">
                  <p className="text-sm text-orange-800 dark:text-orange-200">
                    <strong>Atenção:</strong> Seus créditos estão acabando.
                    Considere fazer upgrade do seu plano.
                  </p>
                </div>
              )}

              {credits?.isEmpty && (
                <div className="bg-red-50 dark:bg-red-950/20 p-3-rounded-lg">
                  <p className="text-sm text-red-800 dark:text-red-200">
                    <strong>Sem créditos:</strong> Você não pode realizar novas
                    operações. Faça upgrade do seu plano para continuar.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
