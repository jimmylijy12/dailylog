"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useSupabaseClient } from "./useSupabaseClient";

type SubscriptionStatus =
  | "active"
  | "canceled"
  | "incomplete"
  | "incomplete_expired"
  | "past_due"
  | "paused"
  | "trialing"
  | "unpaid"
  /** Our own DB-tracked free trial -- distinct from Stripe's "trialing" so the two can never be confused. */
  | "free_trial"
  | null;

interface SubscriptionState {
  loading: boolean;
  status: SubscriptionStatus;
  trialEndsAt: string | null;
  isPro: boolean;
  refresh: () => Promise<void>;
}

const PRO_STATUSES: SubscriptionStatus[] = ["active", "trialing"];
const TRIAL_MS = 24 * 60 * 60 * 1000;

export function useSubscription(): SubscriptionState {
  const { isSignedIn } = useAuth();
  const supabase = useSupabaseClient();
  const [status, setStatus] = useState<SubscriptionStatus>(null);
  const [trialEndsAt, setTrialEndsAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!isSignedIn) {
      setStatus(null);
      setTrialEndsAt(null);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("subscriptions")
      .select("status, trial_ends_at")
      .maybeSingle();

    if (error) {
      // Fail closed on access, but don't clobber a previously-known-good
      // status on a transient network blip -- a real Pro subscriber
      // shouldn't get bounced to the paywall because one fetch hiccuped.
      console.error("Failed to load subscription", error);
      setLoading(false);
      return;
    }

    if (!data) {
      // No row yet for this account -- start their trial. RLS only allows
      // a signed-in user to do this once, for themselves, with a trial
      // window tightly bounded to ~24h from now (see migration SQL).
      const trialEndsAtIso = new Date(Date.now() + TRIAL_MS).toISOString();
      const { error: startError } = await supabase.from("subscriptions").insert({
        status: "free_trial",
        trial_ends_at: trialEndsAtIso,
      });

      if (!startError) {
        setStatus("free_trial");
        setTrialEndsAt(trialEndsAtIso);
        setLoading(false);
        return;
      }

      // Insert failed -- most likely another tab/request already won the
      // race (the unique constraint on user_id only lets one insert
      // succeed). Re-fetch instead of leaving this tab thinking there's
      // no subscription row at all.
      console.error("Failed to start trial, re-fetching", startError);
      const { data: retryData, error: retryError } = await supabase
        .from("subscriptions")
        .select("status, trial_ends_at")
        .maybeSingle();
      if (retryError) console.error("Retry fetch also failed", retryError);
      setStatus((retryData?.status as SubscriptionStatus) ?? null);
      setTrialEndsAt(retryData?.trial_ends_at ?? null);
      setLoading(false);
      return;
    }

    setStatus((data.status as SubscriptionStatus) ?? null);
    setTrialEndsAt(data.trial_ends_at ?? null);
    setLoading(false);
  }, [isSignedIn, supabase]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    loading,
    status,
    trialEndsAt,
    isPro: PRO_STATUSES.includes(status),
    refresh,
  };
}
