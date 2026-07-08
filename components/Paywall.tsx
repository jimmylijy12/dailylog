"use client";

import { useState } from "react";
import { useClerk } from "@clerk/nextjs";
import { PlanCards } from "./PlanCards";

export function Paywall() {
  const { signOut } = useClerk();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubscribe(interval: "month" | "year") {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interval }),
      });
      if (!res.ok) throw new Error(await res.text());
      const { url } = await res.json();
      window.location.href = url;
    } catch (err) {
      console.error("Failed to start checkout", err);
      setError("Couldn't start checkout. Try again in a moment.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-2xl text-center">
        <span className="inline-flex items-center rounded-full bg-accent-soft text-accent px-3 py-1 text-xs font-semibold mb-4">
          DailyLog Pro
        </span>
        <h1 className="text-2xl font-bold text-foreground mb-2">
          Your free day is up
        </h1>
        <p className="text-sm text-muted mb-8">
          Subscribe to keep your todos, journals, and highlights going.
          Upgrade or change anytime, paid plans open Stripe&apos;s secure
          checkout.
        </p>

        <div className="text-left">
          <PlanCards
            onSubscribe={handleSubscribe}
            loading={loading}
            trialActive={false}
          />
        </div>

        {error && <p className="text-sm text-red-500 mt-4">{error}</p>}

        <button
          onClick={() => signOut()}
          className="mt-8 block mx-auto text-sm text-muted hover:text-foreground transition-colors"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
