import { describe, expect, it } from 'vitest';
import { formatCurrency, resolvePricing } from '@/components/plans/pricing-utils';

describe('pricing-utils', () => {
  it('formats currency with pt-BR locale deterministically', () => {
    expect(formatCurrency(400, 'USD')).toMatch(/^US\$\s?4,00$/u);
    expect(formatCurrency(400, 'BRL')).toMatch(/^R\$\s?4,00$/u);
  });

  it('returns fallback for invalid amount', () => {
    expect(formatCurrency(Number.NaN, 'USD')).toBe('-');
  });

  it('resolves monthly pricing with localized label', () => {
    const result = resolvePricing(
      { priceMonthlyCents: 400, priceYearlyCents: 4000, currency: 'USD' },
      'monthly'
    );

    expect(result.hasPrice).toBe(true);
    expect(result.resolvedPeriod).toBe('monthly');
    expect(result.billingSuffix).toBe('mês');
    expect(result.priceLabel).toMatch(/^US\$\s?4,00$/u);
  });
});
