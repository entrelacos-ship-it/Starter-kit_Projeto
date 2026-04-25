// Map Clerk price IDs to the number of credits to add
// DEPRECATED: Use src/lib/stripe/credit-packs.ts instead (Stripe is now the primary billing provider)

export {
  CREDIT_PACK_PRICE_TO_CREDITS,
  getCreditsForPrice,
} from '@/lib/stripe/credit-packs';
