"use client";

import { useEffect, useState } from "react";
import { TIMEZONE_STORAGE_KEY, detectTimezone } from "./timezone";

const CHANGE_EVENT = "journal-app-timezone-change";

export function useTimezonePref() {
  const [timezone, setTimezoneState] = useState<string>("UTC");

  useEffect(() => {
    const stored = window.localStorage.getItem(TIMEZONE_STORAGE_KEY);
    setTimezoneState(stored || detectTimezone());

    function onChange(e: Event) {
      setTimezoneState((e as CustomEvent<string>).detail);
    }
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => window.removeEventListener(CHANGE_EVENT, onChange);
  }, []);

  function setTimezone(tz: string) {
    window.localStorage.setItem(TIMEZONE_STORAGE_KEY, tz);
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: tz }));
  }

  return { timezone, setTimezone };
}
