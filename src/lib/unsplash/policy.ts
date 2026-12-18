/**
 * Unsplash free-tier politeness for DropWallet.
 * Shared hub with GrantDeck — stay under 40 live miss calls / rolling hour
 * so both apps combined stay under Unsplash's 50/hr free limit.
 */
export const UNSPLASH_HOURLY_HARD_CAP = 40;

/** Stop before the provider's remaining counter gets dangerous. */
export const UNSPLASH_REMAINING_ABORT = 5;
