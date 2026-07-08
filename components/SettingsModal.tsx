"use client";

import { useEffect, useMemo, useState } from "react";
import { useUser, useClerk } from "@clerk/nextjs";
import { usePaywall } from "@/lib/usePaywall";
import { PlanCards } from "./PlanCards";
import { THEME_PRESETS } from "@/lib/themePresets";
import { useTheme, ThemeMode } from "@/lib/useTheme";
import { useAccent } from "@/lib/useAccent";
import { ACCENTS } from "@/lib/accent";
import { useDefaultViewPref } from "@/lib/useDefaultViewPref";
import { DefaultViewPref } from "@/lib/defaultView";
import { useTimezonePref } from "@/lib/useTimezonePref";
import { listTimezones } from "@/lib/timezone";
import { useLanguagePref } from "@/lib/useLanguagePref";
import { LANGUAGES } from "@/lib/language";

export type Section = "account" | "general" | "theme" | "billing";

const SECTIONS: { id: Section; label: string }[] = [
  { id: "account", label: "Account" },
  { id: "general", label: "General" },
  { id: "theme", label: "Theme" },
  { id: "billing", label: "Billing" },
];

const APPEARANCE_MODES: { id: ThemeMode; label: string; swatch: string }[] = [
  { id: "light", label: "Light", swatch: "bg-white" },
  { id: "dark", label: "Dark", swatch: "bg-neutral-900" },
  {
    id: "system",
    label: "System",
    swatch: "bg-gradient-to-br from-white to-neutral-900",
  },
];

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  initialSection?: Section;
}

export function SettingsModal({ open, onClose, initialSection }: SettingsModalProps) {
  const [section, setSection] = useState<Section>(initialSection ?? "account");

  useEffect(() => {
    if (open) setSection(initialSection ?? "account");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const { user } = useUser();
  const { openUserProfile, signOut } = useClerk();
  const { mode, setMode } = useTheme();
  const { accent, setAccent } = useAccent();
  const { pref, setPref } = useDefaultViewPref();
  const { timezone, setTimezone } = useTimezonePref();
  const { language, setLanguage } = useLanguagePref();
  const timezones = useMemo(() => listTimezones(), []);
  const paywall = usePaywall();
  const [billingLoading, setBillingLoading] = useState(false);
  const [billingError, setBillingError] = useState<string | null>(null);

  async function goToCheckout(interval: "month" | "year") {
    setBillingLoading(true);
    setBillingError(null);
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
      setBillingError("Couldn't start checkout. Try again in a moment.");
      setBillingLoading(false);
    }
  }

  async function goToPortal() {
    setBillingLoading(true);
    setBillingError(null);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      if (!res.ok) throw new Error(await res.text());
      const { url } = await res.json();
      window.location.href = url;
    } catch (err) {
      console.error("Failed to open billing portal", err);
      setBillingError("Couldn't open billing settings. Try again in a moment.");
      setBillingLoading(false);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl h-[72vh] bg-surface rounded-xl shadow-2xl border border-border overflow-hidden flex">
        <div className="w-48 shrink-0 bg-background p-3 overflow-y-auto">
          <h2 className="px-2.5 py-2 text-sm font-semibold text-foreground">
            Settings
          </h2>
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSection(s.id)}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
                section === s.id
                  ? "bg-nav-active text-nav-active-foreground"
                  : "text-foreground/80 hover:bg-foreground/8"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6 relative">
          <button
            onClick={onClose}
            aria-label="Close settings"
            className="absolute top-4 right-4 text-muted hover:text-foreground text-lg leading-none transition-colors"
          >
            ×
          </button>

          {section === "account" && (
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-6">
                Account
              </h3>
              <div className="flex items-center gap-4 mb-6">
                {user?.imageUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={user.imageUrl}
                    alt=""
                    className="w-14 h-14 rounded-full"
                  />
                )}
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {user?.fullName || user?.username || "Your account"}
                  </p>
                  <p className="text-sm text-muted">
                    {user?.primaryEmailAddress?.emailAddress}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => openUserProfile()}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-background border border-border text-foreground hover:bg-foreground/5 transition-colors"
                >
                  Manage account
                </button>
                <button
                  onClick={() => signOut()}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-accent hover:bg-accent-soft transition-colors"
                >
                  Sign out
                </button>
              </div>
            </div>
          )}

          {section === "general" && (
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-6">
                General
              </h3>

              <label className="block text-sm font-medium text-foreground mb-2">
                Home view
              </label>
              <select
                value={pref}
                onChange={(e) => setPref(e.target.value as DefaultViewPref)}
                className="w-full max-w-xs px-3 py-2 rounded-lg border border-border bg-surface text-sm text-foreground outline-none focus:border-accent/60"
              >
                <option value="day">Today</option>
                <option value="upcoming">Upcoming</option>
                <option value="journals">Journals</option>
              </select>
              <p className="text-xs text-muted mt-2 mb-6">
                The page DailyLog opens to when you sign in.
              </p>

              <label className="block text-sm font-medium text-foreground mb-2">
                Timezone
              </label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full max-w-xs px-3 py-2 rounded-lg border border-border bg-surface text-sm text-foreground outline-none focus:border-accent/60"
              >
                {timezones.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted mt-2 mb-6">
                Determines what counts as &quot;today&quot; for new entries,
                due dates, and Upcoming.
              </p>

              <label className="block text-sm font-medium text-foreground mb-2">
                Language
              </label>
              <select
                value={language}
                onChange={(e) =>
                  setLanguage(e.target.value as (typeof LANGUAGES)[number]["code"])
                }
                className="w-full max-w-xs px-3 py-2 rounded-lg border border-border bg-surface text-sm text-foreground outline-none focus:border-accent/60"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted mt-2">
                Only English is fully supported right now. Other languages
                are saved as a preference, but the interface will stay in
                English until translations ship.
              </p>
            </div>
          )}

          {section === "theme" && (
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-6">
                Theme
              </h3>

              <p className="text-sm font-medium text-foreground mb-2">
                Presets
              </p>
              <div className="grid grid-cols-4 gap-3 mb-6 max-w-lg">
                {THEME_PRESETS.map((p) => {
                  const active = mode === p.mode && accent === p.accent;
                  return (
                    <button
                      key={p.id}
                      onClick={() => {
                        setMode(p.mode);
                        setAccent(p.accent);
                      }}
                      className={`rounded-xl border-2 p-3 flex flex-col items-center gap-2 transition-colors ${
                        active ? "border-accent" : "border-border"
                      }`}
                    >
                      <span
                        className="w-10 h-7 rounded-md border border-border flex items-center justify-center"
                        style={{ backgroundColor: p.bg }}
                      >
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: p.dot }}
                        />
                      </span>
                      <span className="text-xs text-foreground">{p.label}</span>
                    </button>
                  );
                })}
              </div>

              <p className="text-sm font-medium text-foreground mb-2">
                Appearance
              </p>
              <div className="grid grid-cols-3 gap-3 mb-6 max-w-sm">
                {APPEARANCE_MODES.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMode(m.id)}
                    className={`rounded-xl border-2 p-3 text-left transition-colors ${
                      mode === m.id ? "border-accent" : "border-border"
                    }`}
                  >
                    <div
                      className={`h-10 rounded-md border border-border mb-2 ${m.swatch}`}
                    />
                    <span className="text-xs font-medium text-foreground">
                      {m.label}
                    </span>
                  </button>
                ))}
              </div>

              <p className="text-sm font-medium text-foreground mb-2">
                Accent color
              </p>
              <div className="grid grid-cols-3 gap-3 max-w-sm">
                {ACCENTS.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => setAccent(a.id)}
                    className={`rounded-xl border-2 p-3 flex flex-col items-center gap-2 transition-colors ${
                      accent === a.id ? "border-accent" : "border-border"
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full"
                      style={{ backgroundColor: a.swatch }}
                    />
                    <span className="text-xs text-foreground">{a.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {section === "billing" && (
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-1">
                Plan &amp; billing
              </h3>
              <p className="text-xs text-muted mb-5">
                Your plan, what it includes, and your payment details, billed
                securely through Stripe.
              </p>

              <div className="rounded-xl border border-border bg-background p-4 mb-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-wide text-muted uppercase mb-0.5">
                    Current plan
                  </p>
                  <p className="text-lg font-bold text-foreground">
                    {paywall.isPro ? "Pro" : "Free"}
                  </p>
                  <p className="text-xs text-muted">
                    {paywall.isPro
                      ? "Thanks for supporting DailyLog."
                      : paywall.trialActive
                      ? `Trial: ${Math.max(
                          1,
                          Math.ceil(paywall.trialMsRemaining / (60 * 60 * 1000))
                        )} hour${
                          paywall.trialMsRemaining > 60 * 60 * 1000 ? "s" : ""
                        } of full access left.`
                      : "Your free day has ended."}
                  </p>
                </div>
                {paywall.isPro && (
                  <button
                    onClick={goToPortal}
                    disabled={billingLoading}
                    className="shrink-0 px-4 py-2 rounded-lg text-sm font-medium bg-surface border border-border text-foreground hover:bg-foreground/5 transition-colors disabled:opacity-50"
                  >
                    {billingLoading ? "Opening…" : "Manage billing"}
                  </button>
                )}
              </div>

              {!paywall.isPro && (
                <>
                  <p className="text-sm font-medium text-foreground mb-3">
                    Choose your plan
                  </p>
                  <PlanCards
                    onSubscribe={goToCheckout}
                    loading={billingLoading}
                    trialActive={paywall.trialActive}
                  />
                </>
              )}

              {billingError && (
                <p className="text-sm text-red-500 mt-4">{billingError}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
