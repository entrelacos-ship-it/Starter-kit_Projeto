// Map Stripe price IDs to the number of credits to add
// Fill these with your actual Stripe Price IDs for credit packs
// Example:
export const CREDIT_PACK_PRICE_TO_CREDITS: Record<string, number> = {
  // price_xxx: 100, // Small pack: 100 credits
  // price_yyy: 500, // Medium pack: 500 credits
  // price_zzz: 2000, // Large pack: 2000 credits
};

export function getCreditsForPrice(
  priceId: string | undefined | null
): number | null {
  if (!priceId) return null;
  const credits = CREDIT_PACK_PRICE_TO_CREDITS[priceId];
  return Number.isFinite(credits) ? credits : null;
}
