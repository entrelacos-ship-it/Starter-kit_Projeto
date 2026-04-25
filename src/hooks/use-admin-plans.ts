'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

export interface Plan {
  id: string;
  clerkId: string | null;
  name: string;
  credits: number;
  active: boolean;
  clerkName?: string | null;
  currency?: string | null;
  priceMonthlyCents?: number | null;
  priceYearlyCents?: number | null;
  description?: string | null;
  features?: Array<{
    name: string;
    description?: string | null;
    included?: boolean | null;
  }> | null;
  badge?: string | null;
  highlight?: boolean | null;
  ctaType?: 'checkout' | 'contact' | null;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
  billingSource?: 'stripe' | 'manual' | null;
  stripePriceIdMonthly?: string | null;
  stripePriceIdYearly?: string | null;
}

export interface PlansResponse {
  plans: Plan[];
}

export function useAdminPlans() {
  return useQuery<PlansResponse>({
    queryKey: ['admin-plans'],
    queryFn: () => api.get('/api/admin/plans'),
    staleTime: 2 * 60_000,
    gcTime: 10 * 60_000,
  });
}

export function useClerkPlans() {
  return {
    data: undefined,
    refetch: async () => ({ data: undefined }),
    isFetching: false,
  };
}

export function useCreatePlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (plan: {
      clerkId?: string;
      clerkName?: string | null;
      billingSource?: 'stripe' | 'manual';
      name: string;
      credits: number;
      active?: boolean;
      currency?: string | null;
      priceMonthlyCents?: number | null;
      priceYearlyCents?: number | null;
      description?: string | null;
      features?: Array<{
        name: string;
        description?: string | null;
        included?: boolean | null;
      }> | null;
      badge?: string | null;
      highlight?: boolean | null;
      ctaType?: 'checkout' | 'contact' | null;
      ctaLabel?: string | null;
      ctaUrl?: string | null;
      sortOrder?: number | null;
      stripePriceIdMonthly?: string | null;
      stripePriceIdYearly?: string | null;
    }) => api.post('/api/admin/plans', plan),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-plans'] });
    },
  });
}

export function useUpdatePlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      planId,
      clerkId,
      ...plan
    }: {
      planId?: string;
      clerkId?: string;
      clerkName?: string | null;
      billingSource?: 'stripe' | 'manual';
      name?: string;
      credits?: number;
      active?: boolean;
      currency?: string | null;
      priceMonthlyCents?: number | null;
      priceYearlyCents?: number | null;
      description?: string | null;
      features?: Array<{
        name: string;
        description?: string | null;
        included?: boolean | null;
      }> | null;
      badge?: string | null;
      highlight?: boolean | null;
      ctaType?: 'checkout' | 'contact' | null;
      ctaLabel?: string | null;
      ctaUrl?: string | null;
      sortOrder?: number | null;
      stripePriceIdMonthly?: string | null;
      stripePriceIdYearly?: string | null;
    }) => {
      const identifier = planId ?? clerkId;
      if (!identifier) {
        return Promise.reject(new Error('Plan identifier is required'));
      }
      return api.put(`/api/admin/plans/${encodeURIComponent(identifier)}`, {
        clerkId,
        planId,
        ...plan,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-plans'] });
    },
  });
}

export function useDeletePlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (identifier: string) =>
      api.delete(`/api/admin/plans/${encodeURIComponent(identifier)}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-plans'] });
    },
  });
}
