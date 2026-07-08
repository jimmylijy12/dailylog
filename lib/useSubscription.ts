"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
  onboarded: boolean;
  refresh: () => Promise<void>;
  markOnboarded: () => Promise<void>;
}

const PRO_STATUSES: SubscriptionStatus[] = ["active", "trialing"];
const TRIAL_MS = 24 * 60 * 60 * 1000;

export function useSubscription(): SubscriptionState {
  const { isLoaded: authLoaded, isSignedIn, userId } = useAuth();
  const supabase = useSupabaseClient();
  const [status, setStatus] = useState<SubscriptionStatus>(null);
  const [trialEndsAt, setTrialEndsAt] = useState<string | null>(null);
  const [onboarded, setOnboarded] = useState(false);
  const [loading, setLoading] = useState(true);
  // Bumped at the start of every refresh() call; a call only applies its
  // result if it's still the most recent one by the time it resolves. This
  // guards against an older, slower request landing after a newer one and
  // clobbering fresher state (e.g. the checkout-success poll firing
  // refresh() every 1.5s -- responses aren't guaranteed to resolve in order).
  const requestIdRef = useRef(0);

  const refresh = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    const isCurrent = () => requestIdRef.current === requestId;

    if (!authLoaded) {
      // Clerk hasn't determined auth state yet -- isSignedIn is `undefined`
      // here, not `false`. Treating that the same as "confirmed signed out"
      // was the bug: it reset onboarded/loading to their signed-out values
      // for one render, right before the real signed-in fetch resolved,
      // which is what caused the onboarding-screen flash on refresh.
      return;
    }

    if (!isSignedIn) {
      if (!isCurrent()) return;
      setStatus(null);
      setTrialEndsAt(null);
      setOnboarded(false);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("subscriptions")
      .select("status, trial_ends_at, onboarded")
      .maybeSingle();

    if (!isCurrent()) return;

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

      if (!isCurrent()) return;

      if (!startError) {
        setStatus("free_trial");
        setTrialEndsAt(trialEndsAtIso);
        setOnboarded(false);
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
        .select("status, trial_ends_at, onboarded")
        .maybeSingle();
      if (!isCurrent()) return;
      if (retryError) console.error("Retry fetch also failed", retryError);
      setStatus((retryData?.status as SubscriptionStatus) ?? null);
      setTrialEndsAt(retryData?.trial_ends_at ?? null);
      setOnboarded(retryData?.onboarded ?? false);
      setLoading(false);
      return;
    }

    setStatus((data.status as SubscriptionStatus) ?? null);
    setTrialEndsAt(data.trial_ends_at ?? null);
    setOnboarded(data.onboarded ?? false);
    setLoading(false);
  }, [authLoaded, isSignedIn, supabase]);

  const markOnboarded = useCallback(async () => {
    setOnboarded(true);
    if (!userId) return;
    // PostgREST rejects any UPDATE with no filter at all ("UPDATE requires
    // a WHERE clause"), even though RLS alone would already scope this to
    // the caller's own row -- so an explicit .eq() is required, not
    // optional. .select() lets us confirm a row actually came back, since a
    // filter that matches nothing still reports no `error`.
    const { data, error } = await supabase
      .from("subscriptions")
      .update({ onboarded: true })
      .eq("user_id", userId)
      .select("user_id");
    if (error || !data || data.length === 0) {
      console.error(
        "Failed to persist onboarded flag, re-fetching",
        error ?? "zero rows affected"
      );
      await refresh();
    }
  }, [supabase, refresh, userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    loading,
    status,
    trialEndsAt,
    isPro: PRO_STATUSES.includes(status),
    onboarded,
    refresh,
    markOnboarded,
  };
}
