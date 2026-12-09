/** Prices can be shown in naira, USDC or XLM. */
export const CURRENCIES = ['NGN', 'USDC', 'XLM'] as const;
export type Currency = (typeof CURRENCIES)[number];

export const DEFAULT_CURRENCY: Currency = 'USDC';

export function isCurrency(value: unknown): value is Currency {
  return typeof value === 'string' && (CURRENCIES as readonly string[]).includes(value);
}

/** Cookie names shared by the currency and language switchers. */
export const CURRENCY_COOKIE = 'iwosan_currency';
export const LOCALE_COOKIE = 'iwosan_locale';

/** Cookie lifetime: a year, so the choice survives visits. */
export const PREFERENCE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Read a cookie value in the browser; `null` during SSR. */
export function readCookie(name: string): string | null {
  if (typeof document === 'undefined') {
    return null;
  }
  const match = document.cookie
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

/** Persist a cookie for a year across the whole site. */
export function writeCookie(name: string, value: string): void {
  if (typeof document === 'undefined') {
    return;
  }
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${PREFERENCE_COOKIE_MAX_AGE}; samesite=lax`;
}

/**
 * The price to show for a listing. The API adds `displayPrice` and
 * `displayCurrency` when a currency is requested; without them the stored
 * price is shown.
 */
export function displayListingPrice(listing: {
  unitPrice: string;
  currency: string;
  displayPrice?: string;
  displayCurrency?: string;
}): { amount: string; currency: string } {
  return {
    amount: listing.displayPrice ?? listing.unitPrice,
    currency: listing.displayCurrency ?? listing.currency,
  };
}
