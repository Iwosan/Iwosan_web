'use client';

export const dynamic = 'force-dynamic';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BadgeCheck, Leaf, Pill, Search, Stethoscope, UserRound } from 'lucide-react';
import { useMarketplacePreferences } from '@/context/MarketplacePreferences';
import { displayListingPrice } from '@/lib/currency';
import type { MarketplaceTranslationKey } from '@/lib/i18n';
import {
  fetchMarketplaceListings,
  type ListingKind,
  type MarketplaceListing,
} from '@/services/api.service';

const categories: {
  kind?: ListingKind;
  labelKey: MarketplaceTranslationKey;
  icon: typeof Pill;
}[] = [
  { labelKey: 'marketplace.category.all', icon: Search },
  { kind: 'equipment', labelKey: 'marketplace.category.equipment', icon: Stethoscope },
  { kind: 'orthodox_drug', labelKey: 'marketplace.category.orthodoxDrug', icon: Pill },
  { kind: 'native_drug', labelKey: 'marketplace.category.nativeDrug', icon: Leaf },
  { kind: 'personnel', labelKey: 'marketplace.category.personnel', icon: UserRound },
];

const modeLabelKey: Record<MarketplaceListing['mode'], MarketplaceTranslationKey> = {
  sale: 'marketplace.mode.sale',
  rental: 'marketplace.mode.rental',
  hire: 'marketplace.mode.hire',
};

export default function MarketplacePage() {
  const { currency, t } = useMarketplacePreferences();
  const [kind, setKind] = useState<ListingKind | undefined>();
  const [search, setSearch] = useState('');

  const { data: listings = [], isLoading, isError } = useQuery({
    queryKey: ['marketplace', kind, search, currency],
    queryFn: () =>
      fetchMarketplaceListings({
        ...(kind ? { kind } : {}),
        ...(search ? { search } : {}),
        currency,
      }),
  });

  return (
    <main className="max-w-6xl mx-auto px-5 sm:px-8 py-24">
      <h1 className="text-3xl font-bold text-text-1">{t('marketplace.title')}</h1>
      <p className="mt-2 text-text-2 max-w-2xl">{t('marketplace.intro')}</p>

      <div className="mt-8 flex flex-wrap gap-2">
        {categories.map(({ kind: k, labelKey, icon: Icon }) => (
          <button
            key={labelKey}
            type="button"
            onClick={() => setKind(k)}
            aria-pressed={kind === k}
            className={kind === k ? 'btn-primary' : 'btn-secondary'}
          >
            <Icon className="w-4 h-4 inline mr-1.5" aria-hidden />
            {t(labelKey)}
          </button>
        ))}
      </div>

      <label className="mt-4 block">
        <span className="sr-only">{t('marketplace.searchLabel')}</span>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('marketplace.searchPlaceholder')}
          className="w-full max-w-md rounded-lg px-3 py-2 bg-transparent border border-white/10 text-text-1"
        />
      </label>

      {isLoading && <p className="mt-8 text-text-2">{t('marketplace.loading')}</p>}
      {isError && <p className="mt-8 text-red-400">{t('marketplace.loadError')}</p>}
      {!isLoading && !isError && listings.length === 0 && (
        <p className="mt-8 text-text-2">{t('marketplace.empty')}</p>
      )}

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {listings.map((listing) => {
          const price = displayListingPrice(listing);
          return (
            <li key={listing.id} className="card p-5">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-semibold text-text-1">
                  <Link href={`/marketplace/${listing.id}`} className="hover:underline">
                    {listing.title}
                  </Link>
                </h2>
                {listing.verified && (
                  <BadgeCheck
                    className="w-5 h-5 shrink-0 text-green-500"
                    aria-label={t('marketplace.verified')}
                  />
                )}
              </div>
              <p className="mt-1 text-xs text-text-2">{t(modeLabelKey[listing.mode])}</p>
              {listing.description && (
                <p className="mt-3 text-sm text-text-2 line-clamp-3">{listing.description}</p>
              )}
              <p className="mt-4 text-lg font-bold text-text-1">
                {price.amount} {price.currency}
              </p>
              {listing.location && <p className="text-xs text-text-2">{listing.location}</p>}
              {listing.regulatoryNumber && (
                <p className="text-xs text-text-2">
                  {t('marketplace.regNumber', { number: listing.regulatoryNumber })}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
