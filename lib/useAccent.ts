"use client";

import { useEffect, useState } from "react";
import { ACCENTS, ACCENT_STORAGE_KEY, AccentId } from "./accent";

export function useAccent() {
  const [accent, setAccentState] = useState<AccentId>("orange");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(
      ACCENT_STORAGE_KEY
    ) as AccentId | null;
    const initial =
      stored && ACCENTS.some((a) => a.id === stored) ? stored : "orange";
    setAccentState(initial);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.setAttribute("data-accent", accent);
    window.localStorage.setItem(ACCENT_STORAGE_KEY, accent);
  }, [accent, mounted]);

  function setAccent(id: AccentId) {
    setAccentState(id);
  }

  return { accent, setAccent, mounted };
}
