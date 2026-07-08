"use client";

import { useSubscription } from "./useSubscription";

/** Kill switch: set NEXT_PUBLIC_PAYWALL_ENABLED=false while Billing/Stripe isn't fully set up yet. */
const PAYWALL_ENABLED = process.env.NEXT_PUBLIC_PAYWALL_ENABLED !== "false";

interface PaywallStatus {
  /** True while the subscription lookup is still resolving; don't make gating decisions yet. */
  loading: boolean;
  isPro: boolean;
  /** True while trial_ends_at (set once, server-side, at trial start) is still in the future. */
  trialActive: boolean;
  trialMsRemaining: number;
  /** True once the trial has ended and the user still isn't on Pro. */
  locked: boolean;
  /** DB-backed, not Clerk's unsafeMetadata -- avoids a stale-client-cache flash on login. */
  onboarded: boolean;
  refreshSubscription: () => Promise<void>;
  markOnboarded: () => Promise<void>;
}

/**
 * Every account gets a 24-hour free trial, then the app is Pro-only. The
 * trial window itself is tracked server-side (subscriptions.trial_ends_at,
 * set once at trial start) and enforced by RLS on the data tables -- this
 * hook mirrors that same value for the UI, it isn't the source of truth.
 */
export function usePaywall(): PaywallStatus {
  const subscription = useSubscription();

  if (subscription.loading) {
    return {
      loading: true,
      isPro: false,
      trialActive: false,
      trialMsRemaining: 0,
      locked: false,
      onboarded: false,
      refreshSubscription: subscription.refresh,
      markOnboarded: subscription.markOnboarded,
    };
  }

  const trialEndsAtMs = subscription.trialEndsAt
    ? new Date(subscription.trialEndsAt).getTime()
    : 0;
  const trialMsRemaining = Math.max(0, trialEndsAtMs - Date.now());
  const trialActive = trialMsRemaining > 0;

  return {
    loading: false,
    isPro: subscription.isPro,
    trialActive,
    trialMsRemaining,
    locked: PAYWALL_ENABLED && !subscription.isPro && !trialActive,
    onboarded: subscription.onboarded,
    refreshSubscription: subscription.refresh,
    markOnboarded: subscription.markOnboarded,
  };
}
