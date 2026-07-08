import "server-only";

/**
 * Fixed base URL for redirect targets (Stripe success/cancel/return URLs).
 * Deliberately not derived from the request's Origin header -- that's
 * client-suppliable and shouldn't be trusted to build URLs Stripe will
 * later redirect a user's browser to.
 */
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
