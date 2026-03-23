"use client";

import { useCallback, useEffect, useState } from "react";
import type { Lang } from "@/lib/menu";

const LANG_KEY = "tuv:lang";

export function useLang() {
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(LANG_KEY);
      if (stored === "vi" || stored === "en") setLang(stored);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const setLangSafe = useCallback((next: Lang) => setLang(next), []);

  return { lang, setLang: setLangSafe };
}

