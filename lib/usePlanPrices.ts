"use client";

import { useEffect, useState } from "react";

interface Price {
  amount: number | null;
  currency: string;
}

interface PlanPrices {
  monthly: Price | null;
  yearly: Price | null;
  loading: boolean;
}

export function formatPrice(price: Price): string {
  if (price.amount === null) return "";
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: price.currency.toUpperCase(),
    minimumFractionDigits: price.amount % 100 === 0 ? 0 : 2,
  }).format(price.amount / 100);
}

export function usePlanPrices(): PlanPrices {
  const [monthly, setMonthly] = useState<Price | null>(null);
  const [yearly, setYearly] = useState<Price | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/stripe/prices")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setMonthly(data.monthly);
        setYearly(data.yearly);
      })
      .catch((err) => console.error("Failed to load prices", err))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { monthly, yearly, loading };
}
