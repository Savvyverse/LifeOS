import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import {
  LANGUAGES,
  LANG_STORAGE_KEY,
  detectInitialLanguage,
  createTranslator
} from "./i18n";

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(detectInitialLanguage);

  const meta = useMemo(
    () => LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0],
    [lang]
  );

  useEffect(() => {
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, meta.code);
    } catch {
      // Ignore storage errors
    }
  }, [meta]);

  const t = useMemo(() => createTranslator(meta.code), [meta.code]);

  const value = useMemo(
    () => ({
      lang: meta.code,
      locale: meta.locale,
      dir: meta.dir,
      nativeLabel: meta.nativeLabel,
      languages: LANGUAGES,
      setLang,
      t
    }),
    [meta, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used inside I18nProvider");
  }
  return ctx;
}
