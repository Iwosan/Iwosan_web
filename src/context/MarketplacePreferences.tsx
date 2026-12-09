'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  CURRENCY_COOKIE,
  DEFAULT_CURRENCY,
  LOCALE_COOKIE,
  type Currency,
  isCurrency,
  readCookie,
  writeCookie,
} from '@/lib/currency';
import { DEFAULT_LOCALE, type Locale, type MarketplaceTranslationKey, isLocale, translate } from '@/lib/i18n';

interface MarketplacePreferences {
  /** Display currency for listing prices. */
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  /** Language for marketplace copy. */
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: MarketplaceTranslationKey, vars?: Record<string, string | number>) => string;
}

const MarketplacePreferencesContext = createContext<MarketplacePreferences | null>(null);

/**
 * Remembers the marketplace currency and language in cookies, so the choice
 * follows the user across pages and visits. Cookies are read after mount to
 * keep server and client markup identical.
 */
export function MarketplacePreferencesProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>(DEFAULT_CURRENCY);
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    const savedCurrency = readCookie(CURRENCY_COOKIE);
    if (isCurrency(savedCurrency)) {
      setCurrencyState(savedCurrency);
    }
    const savedLocale = readCookie(LOCALE_COOKIE);
    if (isLocale(savedLocale)) {
      setLocaleState(savedLocale);
    }
  }, []);

  const setCurrency = useCallback((next: Currency) => {
    setCurrencyState(next);
    writeCookie(CURRENCY_COOKIE, next);
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    writeCookie(LOCALE_COOKIE, next);
  }, []);

  const t = useCallback(
    (key: MarketplaceTranslationKey, vars?: Record<string, string | number>) =>
      translate(locale, key, vars),
    [locale],
  );

  const value = useMemo(
    () => ({ currency, setCurrency, locale, setLocale, t }),
    [currency, setCurrency, locale, setLocale, t],
  );

  return (
    <MarketplacePreferencesContext.Provider value={value}>
      {children}
    </MarketplacePreferencesContext.Provider>
  );
}

/**
 * Marketplace preferences, falling back to English and USDC when used outside
 * the provider (e.g. in an isolated story or test).
 */
export function useMarketplacePreferences(): MarketplacePreferences {
  const context = useContext(MarketplacePreferencesContext);
  if (context) {
    return context;
  }
  return {
    currency: DEFAULT_CURRENCY,
    setCurrency: () => undefined,
    locale: DEFAULT_LOCALE,
    setLocale: () => undefined,
    t: (key, vars) => translate(DEFAULT_LOCALE, key, vars),
  };
}
