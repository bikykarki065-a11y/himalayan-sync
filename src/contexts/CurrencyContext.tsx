import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

export type CurrencyCode = "USD" | "NPR" | "EUR" | "GBP" | "AUD" | "CAD" | "INR";

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  name: string;
  flag: string;
}

export const SUPPORTED_CURRENCIES: CurrencyMeta[] = [
  { code: "USD", symbol: "$", name: "US Dollar", flag: "🇺🇸" },
  { code: "NPR", symbol: "NPR ", name: "Nepalese Rupee", flag: "🇳🇵" },
  { code: "EUR", symbol: "€", name: "Euro", flag: "🇪🇺" },
  { code: "GBP", symbol: "£", name: "British Pound", flag: "🇬🇧" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar", flag: "🇦🇺" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar", flag: "🇨🇦" },
  { code: "INR", symbol: "₹", name: "Indian Rupee", flag: "🇮🇳" },
];

export const FALLBACK_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  NPR: 136.5,
  EUR: 0.92,
  GBP: 0.79,
  AUD: 1.54,
  CAD: 1.39,
  INR: 84.5,
};

const RATE_CACHE_KEY = "hs_currency_rates_v1";
const SELECTED_CURRENCY_KEY = "hs_selected_currency_v1";
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  rates: Record<CurrencyCode, number>;
  convert: (usdAmount: number) => number;
  formatPrice: (usdAmount: number, opts?: { showCode?: boolean; decimals?: number }) => string;
  isLive: boolean;
  lastUpdated: string | null;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

function loadCachedRates(): { rates: Record<CurrencyCode, number>; timestamp: number; isLive: boolean } {
  if (typeof window === "undefined") {
    return { rates: FALLBACK_RATES, timestamp: 0, isLive: false };
  }
  try {
    const raw = localStorage.getItem(RATE_CACHE_KEY);
    if (!raw) return { rates: FALLBACK_RATES, timestamp: 0, isLive: false };
    const parsed = JSON.parse(raw);
    if (parsed?.rates && typeof parsed.timestamp === "number") {
      return {
        rates: { ...FALLBACK_RATES, ...parsed.rates, USD: 1 },
        timestamp: parsed.timestamp,
        isLive: Boolean(parsed.isLive),
      };
    }
  } catch {
    // ignore
  }
  return { rates: FALLBACK_RATES, timestamp: 0, isLive: false };
}

export const CurrencyProvider = ({ children }: { children: React.ReactNode }) => {
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    if (typeof window === "undefined") return "USD";
    const saved = localStorage.getItem(SELECTED_CURRENCY_KEY) as CurrencyCode | null;
    if (saved && SUPPORTED_CURRENCIES.some((c) => c.code === saved)) {
      return saved;
    }
    return "USD";
  });

  const cached = loadCachedRates();
  const [rates, setRates] = useState<Record<CurrencyCode, number>>(cached.rates);
  const [isLive, setIsLive] = useState<boolean>(cached.isLive);
  const [lastUpdated, setLastUpdated] = useState<string | null>(
    cached.timestamp ? new Date(cached.timestamp).toISOString() : null,
  );

  const setCurrency = useCallback((code: CurrencyCode) => {
    setCurrencyState(code);
    try {
      localStorage.setItem(SELECTED_CURRENCY_KEY, code);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const { timestamp } = loadCachedRates();
    if (timestamp && Date.now() - timestamp < CACHE_TTL_MS) {
      return;
    }

    async function fetchRates() {
      const mergeAndSave = (rawRates: Record<string, number>) => {
        const next: Record<CurrencyCode, number> = {
          USD: 1,
          NPR: Number(rawRates.NPR) || FALLBACK_RATES.NPR,
          EUR: Number(rawRates.EUR) || FALLBACK_RATES.EUR,
          GBP: Number(rawRates.GBP) || FALLBACK_RATES.GBP,
          AUD: Number(rawRates.AUD) || FALLBACK_RATES.AUD,
          CAD: Number(rawRates.CAD) || FALLBACK_RATES.CAD,
          INR: Number(rawRates.INR) || FALLBACK_RATES.INR,
        };
        if (cancelled) return;
        const now = Date.now();
        setRates(next);
        setIsLive(true);
        setLastUpdated(new Date(now).toISOString());
        try {
          localStorage.setItem(
            RATE_CACHE_KEY,
            JSON.stringify({ rates: next, timestamp: now, isLive: true }),
          );
        } catch {
          // ignore
        }
      };

      try {
        const res = await fetch("https://open.er-api.com/v6/latest/USD");
        if (res.ok) {
          const json = await res.json();
          if (json?.rates?.NPR) {
            mergeAndSave(json.rates);
            return;
          }
        }
      } catch {
        // try secondary API
      }

      try {
        const res2 = await fetch("https://api.frankfurter.app/latest?from=USD");
        if (res2.ok) {
          const json2 = await res2.json();
          if (json2?.rates) {
            // Frankfurter doesn't include NPR, derive NPR via INR peg (1 INR = 1.6 NPR) if needed
            const inr = Number(json2.rates.INR) || FALLBACK_RATES.INR;
            mergeAndSave({ ...json2.rates, NPR: Number((inr * 1.6).toFixed(2)) });
            return;
          }
        }
      } catch {
        // stay on cached/fallback rates
      }
    }

    fetchRates();
    return () => {
      cancelled = true;
    };
  }, []);

  const convert = useCallback(
    (usdAmount: number): number => {
      const safeUsd = Number.isFinite(usdAmount) ? usdAmount : 0;
      const rate = rates[currency] ?? 1;
      return safeUsd * rate;
    },
    [currency, rates],
  );

  const formatPrice = useCallback(
    (usdAmount: number, opts?: { showCode?: boolean; decimals?: number }): string => {
      const meta = SUPPORTED_CURRENCIES.find((c) => c.code === currency) ?? SUPPORTED_CURRENCIES[0];
      const converted = convert(usdAmount);
      const decimals = opts?.decimals ?? 0;
      const rounded =
        decimals === 0 ? Math.round(converted) : Number(converted.toFixed(decimals));
      const formattedNumber = rounded.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
      const base = `${meta.symbol}${formattedNumber}`;
      if (opts?.showCode && currency !== "NPR") {
        return `${base} ${currency}`;
      }
      return base;
    },
    [currency, convert],
  );

  return (
    <CurrencyContext.Provider
      value={{ currency, setCurrency, rates, convert, formatPrice, isLive, lastUpdated }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    return {
      currency: "USD",
      setCurrency: () => {},
      rates: FALLBACK_RATES,
      convert: (v) => v,
      formatPrice: (v, opts) =>
        `$${Math.round(v).toLocaleString("en-US")}${opts?.showCode ? " USD" : ""}`,
      isLive: false,
      lastUpdated: null,
    };
  }
  return ctx;
}
