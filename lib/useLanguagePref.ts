"use client";

import { useEffect, useState } from "react";
import { LANGUAGE_STORAGE_KEY, LanguageCode } from "./language";

export function useLanguagePref() {
  const [language, setLanguageState] = useState<LanguageCode>("en");

  useEffect(() => {
    const stored = window.localStorage.getItem(
      LANGUAGE_STORAGE_KEY
    ) as LanguageCode | null;
    if (stored) setLanguageState(stored);
  }, []);

  function setLanguage(code: LanguageCode) {
    setLanguageState(code);
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, code);
  }

  return { language, setLanguage };
}
