"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CalendarIcon, BookIcon, CheckIcon, StarIcon } from "./icons";
import { LandingDemo } from "./LandingDemo";
import { FadeIn } from "./FadeIn";
import { usePlanPrices, formatPrice } from "@/lib/usePlanPrices";

const features = [
  {
    icon: <BookIcon width={20} height={20} />,
    title: "Daily journals",
    body: "Every day gets its own page. Write one entry or ten, titled, timestamped, and always where you left them.",
  },
  {
    icon: <CheckIcon width={18} height={18} />,
    title: "Todos with deadlines",
    body: "Jot tasks alongside your writing, set due dates, and see everything coming up in one place.",
  },
  {
    icon: <CalendarIcon width={20} height={20} />,
    title: "Photo memories",
    body: "Attach photos to your journals and browse them again whenever you want to remember.",
  },
  {
    icon: <StarIcon width={18} height={18} />,
    title: "Highlights",
    body: "Pull out the key things, ideas, and lessons worth keeping, separate from the day-to-day writing.",
  },
];

export function Landing() {
  const [headerVisible, setHeaderVisible] = useState(false);
  const { monthly, yearly } = usePlanPrices();
  const savePercent =
    monthly?.amount && yearly?.amount
      ? Math.round((1 - yearly.amount / (monthly.amount * 12)) * 100)
      : null;

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setHeaderVisible(true);
      return;
    }
    const timer = setTimeout(() => setHeaderVisible(true), 30);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header
        className={`sticky top-0 z-30 bg-background/80 backdrop-blur border-b border-border transition-opacity duration-700 ease-out ${
          headerVisible ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="flex items-center justify-between px-8 h-16 max-w-6xl mx-auto w-full">
          <div className="flex items-center gap-2">
            <Image
              src="/logo.png"
              alt=""
              width={28}
              height={28}
              className="w-7 h-7 rounded-lg"
            />
            <span className="text-[15px] font-semibold text-foreground">
              DailyLog
            </span>
          </div>
          <nav className="flex items-center gap-2">
            <Link
              href="/sign-in"
              className="px-4 py-2 rounded-lg text-sm font-medium text-foreground hover:bg-foreground/5 transition-colors"
            >
              Log in
            </Link>
            <Link
              href="/sign-up"
              className="px-4 py-2 rounded-lg text-sm font-medium bg-accent text-accent-foreground hover:opacity-90 transition-opacity"
            >
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <FadeIn delayMs={150}>
          <section className="flex flex-col items-center text-center px-8 pt-20 pb-16">
            <h1 className="text-5xl sm:text-6xl font-bold text-foreground tracking-tight max-w-3xl leading-[1.1]">
              Your day, captured.
            </h1>
            <p className="mt-5 text-lg text-muted max-w-xl leading-relaxed">
              One calm page per day for your journal, your todos, your
              photos, and the ideas worth remembering. Nothing in the way.
            </p>
            <div className="flex items-center gap-3 mt-8">
              <Link
                href="/sign-up"
                className="px-6 py-3 rounded-lg bg-accent text-accent-foreground text-[15px] font-medium hover:opacity-90 transition-opacity"
              >
                Start your free 24-hour trial
              </Link>
              <Link
                href="/sign-in"
                className="px-6 py-3 rounded-lg text-[15px] font-medium text-foreground hover:bg-foreground/5 transition-colors"
              >
                Log in
              </Link>
            </div>
            <p className="mt-4 text-xs text-muted">
              No credit card to start. {monthly ? `${formatPrice(monthly)}/mo` : "Simple pricing"} after your trial.
            </p>
          </section>
        </FadeIn>

        <FadeIn delayMs={400}>
          <section className="px-4 sm:px-8 pb-24">
            <LandingDemo />
          </section>
        </FadeIn>

        <section className="px-8 pb-24 max-w-5xl mx-auto">
          <FadeIn>
            <h2 className="text-3xl font-bold text-foreground text-center mb-3">
              Everything your day needs, nothing it doesn&apos;t
            </h2>
            <p className="text-muted text-center max-w-lg mx-auto mb-12">
              Four simple pieces that work together instead of competing for
              your attention.
            </p>
          </FadeIn>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f, i) => (
              <FadeIn key={f.title} delayMs={i * 100}>
                <div className="text-left bg-surface border border-border rounded-xl p-6 h-full">
                  <span className="inline-flex w-9 h-9 rounded-lg bg-accent-soft text-accent items-center justify-center">
                    {f.icon}
                  </span>
                  <h3 className="mt-4 text-sm font-semibold text-foreground">
                    {f.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-muted leading-relaxed">
                    {f.body}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        <section className="px-8 pb-24 max-w-4xl mx-auto">
          <FadeIn>
            <h2 className="text-3xl font-bold text-foreground text-center mb-3">
              Simple pricing
            </h2>
            <p className="text-muted text-center max-w-lg mx-auto mb-12">
              Every account starts with a free 24-hour trial, no credit card
              required. Keep going with a monthly or yearly plan.
            </p>
          </FadeIn>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <FadeIn>
              <div className="text-left bg-surface border border-border rounded-xl p-6 h-full flex flex-col">
                <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">
                  Free trial
                </span>
                <p className="mt-2 text-2xl font-bold text-foreground">
                  $0<span className="text-sm font-normal text-muted"> /24 hours</span>
                </p>
                <p className="mt-2 text-sm text-muted flex-1">
                  Full access to everything, no card needed to start.
                </p>
              </div>
            </FadeIn>
            <FadeIn delayMs={100}>
              <div className="text-left bg-surface border border-border rounded-xl p-6 h-full flex flex-col">
                <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">
                  Pro Monthly
                </span>
                <p className="mt-2 text-2xl font-bold text-foreground">
                  {monthly ? formatPrice(monthly) : "…"}
                  <span className="text-sm font-normal text-muted"> /month</span>
                </p>
                <p className="mt-2 text-sm text-muted flex-1">
                  Everything in DailyLog. Cancel anytime.
                </p>
              </div>
            </FadeIn>
            <FadeIn delayMs={200}>
              <div className="relative text-left bg-surface border border-border rounded-xl p-6 h-full flex flex-col">
                {savePercent !== null && savePercent > 0 && (
                  <span className="absolute -top-2.5 right-5 px-2 py-0.5 rounded-full bg-accent text-accent-foreground text-[10px] font-semibold">
                    Save {savePercent}%
                  </span>
                )}
                <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">
                  Pro Yearly
                </span>
                <p className="mt-2 text-2xl font-bold text-foreground">
                  {yearly ? formatPrice(yearly) : "…"}
                  <span className="text-sm font-normal text-muted"> /year</span>
                </p>
                <p className="mt-2 text-sm text-muted flex-1">
                  Everything in Pro Monthly, one payment a year.
                </p>
              </div>
            </FadeIn>
          </div>
        </section>

        <FadeIn>
          <section className="px-8 pb-24">
            <div className="max-w-3xl mx-auto text-center bg-surface border border-border rounded-2xl px-8 py-14">
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">
                Start your first page today
              </h2>
              <p className="text-muted mb-8 max-w-md mx-auto">
                Free for 24 hours, no credit card to start.
              </p>
              <Link
                href="/sign-up"
                className="inline-block px-6 py-3 rounded-lg bg-accent text-accent-foreground text-[15px] font-medium hover:opacity-90 transition-opacity"
              >
                Start your free trial
              </Link>
            </div>
          </section>
        </FadeIn>
      </main>

      <FadeIn>
        <footer className="py-8 text-center text-xs text-muted border-t border-border">
          <p>DailyLog. A quiet place for your days.</p>
          <p className="mt-2 flex items-center justify-center gap-3">
            <Link href="/privacy" className="hover:text-foreground transition-colors">
              Privacy Policy
            </Link>
            <span className="text-border">·</span>
            <Link href="/terms" className="hover:text-foreground transition-colors">
              Terms of Service
            </Link>
          </p>
        </footer>
      </FadeIn>
    </div>
  );
}
