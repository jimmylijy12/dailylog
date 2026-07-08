"use client";

import { useEffect, useState } from "react";
import { DefaultViewPref, DEFAULT_VIEW_STORAGE_KEY } from "./defaultView";

export function useDefaultViewPref() {
  const [pref, setPrefState] = useState<DefaultViewPref>("day");

  useEffect(() => {
    const stored = window.localStorage.getItem(
      DEFAULT_VIEW_STORAGE_KEY
    ) as DefaultViewPref | null;
    if (stored) setPrefState(stored);
  }, []);

  function setPref(value: DefaultViewPref) {
    setPrefState(value);
    window.localStorage.setItem(DEFAULT_VIEW_STORAGE_KEY, value);
  }

  return { pref, setPref };
}
