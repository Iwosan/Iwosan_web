'use client';

export const dynamic = 'force-dynamic';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, BadgeCheck, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import ListingGallery from '@/components/marketplace/ListingGallery';
import PaymentAssetPicker from '@/components/marketplace/PaymentAssetPicker';
import { useMarketplacePreferences } from '@/context/MarketplacePreferences';
import { useToast } from '@/hooks/useToast';
import type { MarketplaceTranslationKey } from '@/lib/i18n';
import { placeOrder, type SubmitOrderResult } from '@/lib/marketplace';
import { QUOTE_REFRESH_MS, convertForCheckout, isQuoteExpired } from '@/lib/pathPayment';
import {
  fetchMarketplaceListing,
  fetchMarketplaceQuote,
  type ApiError,
} from '@/services/api.service';
import { useWalletStore } from '@/store/useWalletStore';

const modeLabelKey: Record<'sale' | 'rental' | 'hire', MarketplaceTranslationKey> = {
  sale: 'marketplace.mode.sale',
  rental: 'marketplace.mode.rental',
  hire: 'marketplace.mode.hire',
};

const actionLabelKey: Record<'sale' | 'rental' | 'hire', MarketplaceTranslationKey> = {
  sale: 'marketplace.buyNow',
  rental: 'marketplace.rentNow',
  hire: 'marketplace.hireNow',
};

const unitLabelKey: Record<'sale' | 'rental' | 'hire', MarketplaceTranslationKey> = {
  sale: 'marketplace.quantity',
  rental: 'marketplace.days',
  hire: 'marketplace.daysShifts',
};

export default function ListingDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const { t } = useMarketplacePreferences();
  const { toast } = useToast();
  const { publicKey } = useWalletStore();
  const [units, setUnits] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitOrderResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const {
    data: listing,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['marketplace-listing', id],
    queryFn: () => fetchMarketplaceListing(id as string),
    enabled: Boolean(id),
  });

  const [payAsset, setPayAsset] = useState<string | null>(null);
  const paymentAsset = payAsset ?? listing?.currency ?? 'USDC';
  const converting = Boolean(listing && paymentAsset !== listing.currency);

  const quoteQuery = useQuery({
    queryKey: ['marketplace-quote', id, units, paymentAsset],
    queryFn: () =>
      fetchMarketplaceQuote({ listingId: id as string, units, sourceAsset: paymentAsset }),
    enabled: Boolean(id) && converting,
    refetchInterval: QUOTE_REFRESH_MS,
    retry: false,
  });
  const quoteError = quoteQuery.isError
    ? (quoteQuery.error as unknown as ApiError).status === 404
      ? t('marketplace.noRoute', { asset: paymentAsset })
      : t('marketplace.noQuote')
    : null;

  const maxUnits = listing?.mode === 'sale' ? Math.max(listing.stock, 0) : 99;
  const total = listing ? Number(listing.unitPrice) * units : 0;

  async function handlePlaceOrder() {
    if (!listing) return;
    setSubmitting(true);
    setError(null);
    try {
      if (converting) {
        // Never sign against a stale rate: refresh the quote if it has expired.
        let quote = quoteQuery.data;
        if (!quote || isQuoteExpired(quote)) {
          quote = (await quoteQuery.refetch({ throwOnError: true })).data;
        }
        if (!quote) {
          throw new Error(t('marketplace.noQuote'));
        }
        await convertForCheckout(quote);
        toast(t('marketplace.converted', { asset: paymentAsset, currency: listing.currency }), 'success');
      }
      const submitted = await placeOrder(listing, units);
      setResult(submitted);
      toast(t('marketplace.orderPlaced'), 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : t('marketplace.orderFailed');
      setError(message);
      toast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="max-w-4xl mx-auto px-5 sm:px-8 py-24">
      <Link
        href="/marketplace"
        className="inline-flex items-center gap-1.5 text-sm text-text-2 hover:text-text-1"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden /> {t('marketplace.back')}
      </Link>

      {isLoading && <p className="mt-8 text-text-2">{t('marketplace.loadingListing')}</p>}
      {isError && <p className="mt-8 text-red-400">{t('marketplace.listingError')}</p>}

      {listing && (
        <article className="mt-6 card p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-text-1">{listing.title}</h1>
              <p className="mt-1 text-xs text-text-2">{t(modeLabelKey[listing.mode])}</p>
            </div>
            {listing.verified ? (
              <span className="inline-flex items-center gap-1.5 text-sm text-green-500">
                <BadgeCheck className="w-5 h-5" aria-hidden /> {t('marketplace.verifiedSeller')}
              </span>
            ) : (
              <span className="badge-muted">{t('marketplace.awaitingVerification')}</span>
            )}
          </div>

          {listing.description && (
            <p className="mt-4 text-sm text-text-2 leading-relaxed">{listing.description}</p>
          )}

          {listing.imageUrls && listing.imageUrls.length > 0 && (
            <ListingGallery
              title={listing.title}
              images={listing.imageUrls.map((url, index) => ({
                url,
                alt: `${listing.title} — photo ${index + 1}`,
              }))}
            />
          )}

          <dl className="mt-6 grid gap-3 sm:grid-cols-3">
            <div>
              <dt className="text-xs text-text-3">{t('marketplace.pricePerUnit')}</dt>
              <dd className="text-lg font-bold text-text-1">
                {listing.unitPrice} {listing.currency}
              </dd>
            </div>
            {listing.mode === 'sale' && (
              <div>
                <dt className="text-xs text-text-3">{t('marketplace.inStock')}</dt>
                <dd className="text-sm text-text-1">{listing.stock}</dd>
              </div>
            )}
            {listing.location && (
              <div>
                <dt className="text-xs text-text-3">{t('marketplace.location')}</dt>
                <dd className="text-sm text-text-1">{listing.location}</dd>
              </div>
            )}
            {listing.regulatoryNumber && (
              <div>
                <dt className="text-xs text-text-3">{t('marketplace.regulatoryNumber')}</dt>
                <dd className="text-sm text-text-1">{listing.regulatoryNumber}</dd>
              </div>
            )}
          </dl>

          <hr className="my-6 border-white/10" />

          {!listing.verified && (
            <p className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">
              {t('marketplace.pendingNotice')}
            </p>
          )}

          {result ? (
            <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-green-400">
                <CheckCircle2 className="w-4 h-4" aria-hidden /> {t('marketplace.escrowed')}
              </p>
              <p className="mt-2 text-sm text-text-2">{t('marketplace.escrowHeld')}</p>
              <p className="mt-2 break-all text-xs text-text-3">
                {t('marketplace.transaction', { hash: result.hash })}
              </p>
              {result.orderId && (
                <p className="text-xs text-text-3">
                  {t('marketplace.orderNumber', { id: result.orderId })}
                </p>
              )}
              <Link href="/orders" className="mt-3 inline-block text-sm text-green-400 underline">
                {t('marketplace.viewOrders')}
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <label className="block">
                <span className="text-xs text-text-3">{t(unitLabelKey[listing.mode])}</span>
                <input
                  type="number"
                  min={1}
                  max={maxUnits}
                  value={units}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    setUnits(Number.isFinite(value) ? Math.min(Math.max(value, 1), maxUnits) : 1);
                  }}
                  className="mt-1 block w-32 rounded-lg border border-white/10 bg-transparent px-3 py-2 text-text-1"
                />
              </label>

              <p className="text-sm text-text-2">
                {t('marketplace.total')}{' '}
                <span className="font-semibold text-text-1">
                  {total.toFixed(7).replace(/\.?0+$/, '')} {listing.currency}
                </span>
              </p>

              <PaymentAssetPicker
                listingCurrency={listing.currency}
                value={paymentAsset}
                onChange={setPayAsset}
                quote={quoteQuery.data}
                quoteLoading={quoteQuery.isFetching}
                quoteError={quoteError}
              />

              {error && <p className="text-sm text-red-400">{error}</p>}

              {!publicKey ? (
                <Link href="/login" className="btn-primary inline-flex">
                  {t('marketplace.connectWallet')}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={
                    submitting ||
                    !listing.verified ||
                    maxUnits === 0 ||
                    (converting && (!quoteQuery.data || Boolean(quoteError)))
                  }
                  className="btn-primary inline-flex items-center gap-2 disabled:opacity-50"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden />}
                  {submitting ? t('marketplace.placingOrder') : t(actionLabelKey[listing.mode])}
                </button>
              )}

              <p className="flex items-center gap-2 text-xs text-text-3">
                <ShieldCheck className="w-4 h-4" aria-hidden />
                {t('marketplace.escrowNote')}
              </p>
            </div>
          )}
        </article>
      )}
    </main>
  );
}
