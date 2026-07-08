"use client";

import { CheckIcon } from "./icons";

interface CheckoutSuccessProps {
  onContinue: () => void;
}

export function CheckoutSuccess({ onContinue }: CheckoutSuccessProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="w-14 h-14 rounded-full bg-accent-soft text-accent flex items-center justify-center mb-6">
        <CheckIcon width={22} height={22} />
      </div>
      <h1 className="text-2xl font-bold text-foreground mb-2">
        You&apos;re on DailyLog Pro
      </h1>
      <p className="text-sm text-muted mb-8 max-w-sm">
        Your subscription is active. Thanks for upgrading -- your todos,
        journals, and highlights are all yours to keep.
      </p>
      <button
        onClick={onContinue}
        className="px-5 py-2.5 rounded-lg text-sm font-medium bg-accent text-accent-foreground hover:opacity-90 transition-opacity"
      >
        Go to dashboard
      </button>
    </div>
  );
}
