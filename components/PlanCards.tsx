"use client";

import { usePlanPrices, formatPrice } from "@/lib/usePlanPrices";
import { CheckIcon } from "./icons";

interface PlanCardsProps {
  onSubscribe: (interval: "month" | "year") => void;
  loading: boolean;
  /** True while the user's 24-hour trial is still running. */
  trialActive: boolean;
}

function Feature({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-xs text-foreground/90 leading-snug">
      <CheckIcon width={10} height={10} className="text-accent shrink-0 mt-0.5" />
      {children}
    </li>
  );
}

export function PlanCards({ onSubscribe, loading, trialActive }: PlanCardsProps) {
  const { monthly, yearly } = usePlanPrices();

  const savePercent =
    monthly?.amount && yearly?.amount
      ? Math.round((1 - yearly.amount / (monthly.amount * 12)) * 100)
      : null;

  const zero = monthly
    ? formatPrice({ amount: 0, currency: monthly.currency })
    : "$0";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div
        className={`rounded-xl border-2 bg-surface p-4 flex flex-col ${
          trialActive ? "border-accent" : "border-border"
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">
            Free
          </span>
          {trialActive && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-accent-soft text-accent text-[10px] font-semibold">
              <CheckIcon width={8} height={8} />
              Current
            </span>
          )}
        </div>
        <p className="text-xl font-bold text-foreground">
          {zero}
          <span className="text-xs font-normal text-muted"> /month</span>
        </p>
        <ul className="mt-3 space-y-1.5 flex-1">
          <Feature>Full access for your first 24 hours</Feature>
          <Feature>Journals, todos, and highlights</Feature>
          <Feature>Photos and the full calendar</Feature>
        </ul>
        <button
          disabled
          className="mt-4 w-full px-3 py-2 rounded-lg text-xs font-medium border border-border text-muted cursor-default"
        >
          {trialActive ? "Your current plan" : "Trial ended"}
        </button>
      </div>

      <div className="rounded-xl border-2 border-border bg-surface p-4 flex flex-col">
        <span className="text-[11px] font-semibold tracking-wide text-muted uppercase mb-2">
          Pro Monthly
        </span>
        <p className="text-xl font-bold text-foreground">
          {monthly ? formatPrice(monthly) : "…"}
          <span className="text-xs font-normal text-muted"> /month</span>
        </p>
        <ul className="mt-3 space-y-1.5 flex-1">
          <Feature>Unlimited journals and photos</Feature>
          <Feature>Todos with due dates and Upcoming</Feature>
          <Feature>Highlights, streaks, and calendar</Feature>
          <Feature>Cancel anytime</Feature>
        </ul>
        <button
          onClick={() => onSubscribe("month")}
          disabled={loading}
          className="mt-4 w-full px-3 py-2 rounded-lg text-xs font-semibold bg-accent text-accent-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {loading ? "Redirecting…" : "Upgrade to Pro"}
        </button>
      </div>

      <div className="relative rounded-xl border-2 border-border bg-surface p-4 flex flex-col">
        {savePercent !== null && savePercent > 0 && (
          <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full bg-accent text-accent-foreground text-[10px] font-semibold">
            Save {savePercent}%
          </span>
        )}
        <span className="text-[11px] font-semibold tracking-wide text-muted uppercase mb-2">
          Pro Yearly
        </span>
        <p className="text-xl font-bold text-foreground">
          {yearly ? formatPrice(yearly) : "…"}
          <span className="text-xs font-normal text-muted"> /year</span>
        </p>
        <ul className="mt-3 space-y-1.5 flex-1">
          <Feature>Everything in Pro Monthly</Feature>
          <Feature>One payment for the whole year</Feature>
          <Feature>Best value</Feature>
        </ul>
        <button
          onClick={() => onSubscribe("year")}
          disabled={loading}
          className="mt-4 w-full px-3 py-2 rounded-lg text-xs font-semibold bg-accent text-accent-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {loading ? "Redirecting…" : "Upgrade to Pro"}
        </button>
      </div>
    </div>
  );
}
