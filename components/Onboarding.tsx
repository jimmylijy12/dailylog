"use client";

import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { PlanCards } from "./PlanCards";

const AGE_RANGES = ["Under 18", "18–24", "25–34", "35–44", "45–54", "55+"];

const PURPOSES = [
  { id: "journal", label: "Daily journaling" },
  { id: "todos", label: "To-do lists & tasks" },
  { id: "photos", label: "Photo memories" },
  { id: "goals", label: "Goals & deadlines" },
];

const REFERRALS = [
  "Search engine",
  "Social media",
  "Friend or family",
  "App Store / Play Store",
  "Other",
];

const STEP_COUNT = 4;

interface OnboardingProps {
  onComplete: () => void;
  onCheckoutRedirecting: (redirecting: boolean) => void;
}

export function Onboarding({ onComplete, onCheckoutRedirecting }: OnboardingProps) {
  const { user } = useUser();
  const [step, setStep] = useState(0);
  const [age, setAge] = useState<string | null>(null);
  const [purposes, setPurposes] = useState<string[]>([]);
  const [referral, setReferral] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [billingLoading, setBillingLoading] = useState(false);
  const [billingError, setBillingError] = useState<string | null>(null);

  function togglePurpose(id: string) {
    setPurposes((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }

  async function saveOnboardingAnswers() {
    try {
      await user?.update({
        unsafeMetadata: { onboarded: true, age, purposes, referral },
      });
    } catch (err) {
      console.error("Failed to save onboarding answers", err);
    }
  }

  async function finish() {
    setSaving(true);
    await saveOnboardingAnswers();
    onComplete();
  }

  async function handleUpgrade(interval: "month" | "year") {
    // Tell Home to hold on a neutral screen instead of reactively swapping to
    // the dashboard the moment saveOnboardingAnswers() flips onboarded=true.
    onCheckoutRedirecting(true);
    setBillingLoading(true);
    setBillingError(null);
    try {
      await saveOnboardingAnswers();
      // Mark onboarded now -- otherwise the redirect back from Stripe would
      // land on this same onboarding screen instead of the dashboard, since
      // Home gates on the DB-backed onboarded flag, not local state.
      await onComplete();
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
      setBillingError("Couldn't start checkout. Try again in a moment.");
      setBillingLoading(false);
      onCheckoutRedirecting(false);
    }
  }

  const canContinue =
    (step === 0 && age !== null) ||
    (step === 1 && purposes.length > 0) ||
    (step === 2 && referral !== null) ||
    step === 3;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 py-16">
      <div className={`w-full ${step === 3 ? "max-w-2xl" : "max-w-md"}`}>
        <div className="flex items-center gap-1.5 mb-10 justify-center">
          {Array.from({ length: STEP_COUNT }).map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === step
                  ? "w-6 bg-accent"
                  : i < step
                  ? "w-1.5 bg-accent"
                  : "w-1.5 bg-border"
              }`}
            />
          ))}
        </div>

        {step === 0 && (
          <div>
            <h1 className="text-2xl font-bold text-foreground text-center mb-2">
              How old are you?
            </h1>
            <p className="text-sm text-muted text-center mb-8">
              This helps us tailor DailyLog to you.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {AGE_RANGES.map((range) => (
                <button
                  key={range}
                  onClick={() => setAge(range)}
                  className={`px-4 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${
                    age === range
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-border text-foreground hover:border-accent/40"
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <h1 className="text-2xl font-bold text-foreground text-center mb-2">
              What brings you here?
            </h1>
            <p className="text-sm text-muted text-center mb-8">
              Select all that apply.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {PURPOSES.map((p) => (
                <button
                  key={p.id}
                  onClick={() => togglePurpose(p.id)}
                  className={`px-4 py-4 rounded-xl border-2 text-sm font-medium text-left transition-colors ${
                    purposes.includes(p.id)
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-border text-foreground hover:border-accent/40"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h1 className="text-2xl font-bold text-foreground text-center mb-2">
              How did you hear about us?
            </h1>
            <p className="text-sm text-muted text-center mb-8">
              Just curious!
            </p>
            <div className="space-y-2">
              {REFERRALS.map((r) => (
                <button
                  key={r}
                  onClick={() => setReferral(r)}
                  className={`w-full px-4 py-3 rounded-xl border-2 text-sm font-medium text-left transition-colors ${
                    referral === r
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-border text-foreground hover:border-accent/40"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h1 className="text-2xl font-bold text-foreground text-center mb-2">
              Try DailyLog free for a day
            </h1>
            <p className="text-sm text-muted text-center mb-8">
              Full access for 24 hours. Continue with Pro after that, or
              upgrade right now.
            </p>
            <PlanCards
              onSubscribe={handleUpgrade}
              loading={billingLoading}
              trialActive
            />
            {billingError && (
              <p className="text-sm text-red-500 mt-4 text-center">
                {billingError}
              </p>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 mt-10">
          {step > 0 && (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="px-4 py-2.5 rounded-lg text-sm font-medium text-foreground hover:bg-foreground/5 transition-colors"
            >
              Back
            </button>
          )}
          <button
            onClick={() => {
              if (step < STEP_COUNT - 1) setStep((s) => s + 1);
              else finish();
            }}
            disabled={!canContinue || saving}
            className="flex-1 px-4 py-2.5 rounded-lg text-sm font-medium bg-accent text-accent-foreground hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {step < STEP_COUNT - 1
              ? "Continue"
              : saving
              ? "Setting up…"
              : "Start my free day"}
          </button>
        </div>
      </div>
    </div>
  );
}
