"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { settingsApi } from "./api";
import { useAuth } from "./auth-context";
import { toast } from "sonner";

const DEFAULT_CURRENCY = {
  name: "Bangladesh Taka",
  code: "BDT",
  symbol: "৳",
  position: "left",
};
const DEFAULT_LANGUAGE = { name: "English", locale: "en", flag: "US" };

let currentCurrency = DEFAULT_CURRENCY;
let currentLocale = DEFAULT_LANGUAGE.locale;

const LocaleContext = createContext(null);

export function getCurrencySettings() {
  return currentCurrency;
}

export function getCurrentLocale() {
  return currentLocale;
}

export function getCurrencySymbol() {
  return currentCurrency?.symbol || DEFAULT_CURRENCY.symbol;
}

export function formatNumber(value, options = {}) {
  const parsedValue = Number(value);
  const amount = Number.isFinite(parsedValue) ? parsedValue : 0;
  return amount.toLocaleString(currentLocale || "en", options);
}

export function formatMoney(value, options = {}) {
  const parsedValue = Number(value);
  const amount = Number.isFinite(parsedValue) ? parsedValue : 0;
  const minimumFractionDigits = options.minimumFractionDigits ?? 2;
  const maximumFractionDigits = options.maximumFractionDigits ?? 2;
  const formattedAmount = formatNumber(Math.abs(amount), {
    minimumFractionDigits,
    maximumFractionDigits,
  });
  const sign = amount < 0 ? "-" : "";
  const symbol = getCurrencySymbol();
  const position = currentCurrency?.position || "left";
  const spacing = position.endsWith("_with_space") ? " " : "";

  if (position.startsWith("right")) return `${sign}${formattedAmount}${spacing}${symbol}`;
  return `${sign}${symbol}${spacing}${formattedAmount}`;
}

export function currencyFlagEmoji(countryCode) {
  const code = String(countryCode || "").toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return "🌐";
  return String.fromCodePoint(...[...code].map((letter) => letter.charCodeAt(0) + 127397));
}

export function CountryFlag({ countryCode }) {
  const code = String(countryCode || "").toUpperCase();
  const commonProps = {
    viewBox: "0 0 24 16",
    role: "img",
    "aria-label": `${code} flag`,
    className: "h-4 w-6 rounded-[2px] border border-slate-200/70",
  };

  if (code === "BD") {
    return (
      <svg {...commonProps}>
        <rect width="24" height="16" fill="#006A4E" />
        <circle cx="10.5" cy="8" r="4.3" fill="#F42A41" />
      </svg>
    );
  }
  if (code === "SA") {
    return (
      <svg {...commonProps}>
        <rect width="24" height="16" fill="#006C35" />
        <path d="M5 10.5h14" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M6 9.3v1.2m12-1.2v1.2" stroke="#fff" strokeWidth=".8" />
      </svg>
    );
  }
  if (code === "US") {
    return (
      <svg {...commonProps}>
        <rect width="24" height="16" fill="#fff" />
        <path d="M0 0h24v2H0zm0 4h24v2H0zm0 4h24v2H0zm0 4h24v2H0" fill="#B22234" />
        <rect width="11" height="8.5" fill="#3C3B6E" />
      </svg>
    );
  }

  return (
    <span
      role="img"
      aria-label={`${code} flag`}
      className="inline-flex h-4 w-6 items-center justify-center rounded-[2px] border border-slate-200/70 bg-slate-100 text-xs leading-none"
    >
      {currencyFlagEmoji(code)}
    </span>
  );
}

export function LocaleProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [settings, setSettings] = useState({
    currencies: [],
    languages: [],
    currency: DEFAULT_CURRENCY,
    language: DEFAULT_LANGUAGE,
  });
  const [revision, setRevision] = useState(0);

  const applySettings = useCallback((data) => {
    const language =
      data.languages?.find((item) => item.locale === data.preferences?.languageLocale) ||
      data.defaultLanguage ||
      DEFAULT_LANGUAGE;
    const currency =
      data.currencies?.find((item) => item.code === data.preferences?.currencyCode) ||
      data.defaultCurrency ||
      DEFAULT_CURRENCY;
    currentCurrency = currency;
    currentLocale = language.locale || DEFAULT_LANGUAGE.locale;
    setSettings({
      currencies: data.currencies || [],
      languages: data.languages || [],
      currency,
      language,
    });
    setRevision((value) => value + 1);
  }, []);

  const refresh = useCallback(async () => {
    const data = await settingsApi.locale();
    applySettings(data);
    return data;
  }, [applySettings]);

  useEffect(() => {
    if (authLoading || !user) return;
    let active = true;
    settingsApi.locale()
      .then((data) => {
        if (active) applySettings(data);
      })
      .catch((error) => {
        if (active) console.error("Could not load user locale preferences:", error);
      });
    return () => {
      active = false;
    };
  }, [authLoading, user, applySettings]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = settings.language.locale || "en";
    document.documentElement.dir = ["ar", "fa", "he", "ps", "ur", "yi"].includes(
      settings.language.locale?.split("-")[0]
    )
      ? "rtl"
      : "ltr";
  }, [settings.language]);

  const savePreference = useCallback(async (preference) => {
    await settingsApi.updateLocale(preference);
    return refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({
      ...settings,
      refresh,
      setLanguage: (languageLocale) => savePreference({ languageLocale }),
      setCurrency: (currencyCode) => savePreference({ currencyCode }),
    }),
    [settings, refresh, savePreference]
  );
  const keyedChildren = React.isValidElement(children)
    ? React.cloneElement(children, { key: revision })
    : children;

  return <LocaleContext.Provider value={value}>{keyedChildren}</LocaleContext.Provider>;
}

export function useLocalePreferences() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("useLocalePreferences must be used within LocaleProvider");
  return context;
}

export function useTopbarTranslations() {
  const { language } = useLocalePreferences();
  const locale = language?.locale || "en";
  const [result, setResult] = useState({ locale: "en", translations: {} });

  useEffect(() => {
    let active = true;
    if (locale.split("-")[0] === "en") {
      Promise.resolve().then(() => {
        if (active) setResult({ locale, translations: {} });
      });
      return () => {
        active = false;
      };
    }

    settingsApi.topbarTranslations(locale)
      .then(({ translations }) => {
        if (active) setResult({ locale, translations });
      })
      .catch((error) => {
        if (!active) return;
        console.error("Could not translate topbar text:", error);
        toast.error(error.message || "Could not translate topbar text.");
      });

    return () => {
      active = false;
    };
  }, [locale]);

  return useCallback((text) => {
    const translations = result.locale === locale ? result.translations : {};
    return translations[text] || text;
  }, [result, locale]);
}
