'use client';

import { Globe2, Wallet } from 'lucide-react';
import { CURRENCIES, type Currency } from '@/lib/currency';
import { LOCALES, LOCALE_LABELS, type Locale } from '@/lib/i18n';
import { useMarketplacePreferences } from '@/context/MarketplacePreferences';

interface MarketplacePreferenceControlsProps {
  /** Extra classes for the wrapper, e.g. to stack the selectors on mobile. */
  className?: string;
}

/** Navbar selectors for the marketplace display currency and language. */
export default function MarketplacePreferenceControls({
  className = '',
}: MarketplacePreferenceControlsProps) {
  const { currency, setCurrency, locale, setLocale, t } = useMarketplacePreferences();

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <label className="flex items-center gap-1.5 text-xs text-text-2">
        <Wallet className="w-3.5 h-3.5" aria-hidden />
        <span className="sr-only">{t('nav.currency')}</span>
        <select
          aria-label={t('nav.currency')}
          value={currency}
          onChange={(event) => setCurrency(event.target.value as Currency)}
          className="rounded-md bg-transparent border border-white/10 px-1.5 py-1 text-xs text-text-1"
        >
          {CURRENCIES.map((code) => (
            <option key={code} value={code} className="bg-surface-raised text-text-1">
              {code}
            </option>
          ))}
        </select>
      </label>

      <label className="flex items-center gap-1.5 text-xs text-text-2">
        <Globe2 className="w-3.5 h-3.5" aria-hidden />
        <span className="sr-only">{t('nav.language')}</span>
        <select
          aria-label={t('nav.language')}
          value={locale}
          onChange={(event) => setLocale(event.target.value as Locale)}
          className="rounded-md bg-transparent border border-white/10 px-1.5 py-1 text-xs text-text-1"
        >
          {LOCALES.map((code) => (
            <option key={code} value={code} className="bg-surface-raised text-text-1">
              {LOCALE_LABELS[code]}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
