'use client';

export const dynamic = 'force-dynamic';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BadgeCheck, Clock3, Loader2, Power, Store } from 'lucide-react';
import ListingForm from '@/components/marketplace/ListingForm';
import { useToast } from '@/hooks/useToast';
import { ensureApiSession } from '@/lib/anchor';
import type { ListingImageDraft } from '@/lib/listingImages';
import { KIND_LABELS, MODE_LABELS } from '@/lib/listingValidation';
import {
  createMarketplaceListing,
  deactivateMarketplaceListing,
  fetchSellerListings,
  uploadMarketplaceListingImages,
  type ApiError,
  type CreateMarketplaceListingPayload,
  type MarketplaceListing,
} from '@/services/api.service';
import { useWalletStore } from '@/store/useWalletStore';

export default function SellerDashboardPage() {
  const { publicKey } = useWalletStore();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [created, setCreated] = useState<MarketplaceListing[]>([]);
  const [deactivating, setDeactivating] = useState<string | null>(null);

  const listingsQuery = useQuery({
    queryKey: ['seller-listings', publicKey],
    queryFn: () => fetchSellerListings(publicKey as string),
    enabled: Boolean(publicKey),
  });

  // The public catalogue only returns verified listings, so keep the ones
  // created in this session (which may still be pending) alongside them.
  const byId = new Map<string, MarketplaceListing>();
  for (const listing of [...created, ...(listingsQuery.data ?? [])]) {
    byId.set(listing.id, listing);
  }
  const listings = [...byId.values()];

  async function handleCreate(
    payload: CreateMarketplaceListingPayload,
    images: ListingImageDraft[] = [],
  ) {
    if (!publicKey) return;
    try {
      await ensureApiSession(publicKey);
      let listing = await createMarketplaceListing(payload);
      if (images.length > 0) {
        // Photos need the listing id, so they are uploaded right after creation.
        const uploaded = await uploadMarketplaceListingImages(
          listing.id,
          images.map((image) => image.file),
        );
        listing = { ...listing, images: uploaded.images, imageUrls: uploaded.imageUrls };
      }
      setCreated((current) => [listing, ...current]);
      toast(
        listing.verified
          ? 'Listing published.'
          : 'Listing submitted — it will appear once an admin verifies it.',
        'success',
      );
      void queryClient.invalidateQueries({ queryKey: ['seller-listings', publicKey] });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not create the listing. Try again.';
      toast(message, 'error');
      throw error;
    }
  }

  async function handleDeactivate(listing: MarketplaceListing) {
    if (!publicKey) return;
    setDeactivating(listing.id);
    try {
      await ensureApiSession(publicKey);
      await deactivateMarketplaceListing(listing.id);
      setCreated((current) => current.filter((item) => item.id !== listing.id));
      toast('Listing deactivated.', 'success');
      void queryClient.invalidateQueries({ queryKey: ['seller-listings', publicKey] });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not deactivate the listing. Try again.';
      toast(message, 'error');
    } finally {
      setDeactivating(null);
    }
  }

  if (!publicKey) {
    return (
      <div className="max-w-3xl">
        <h1 className="text-2xl font-bold text-text-1">Seller dashboard</h1>
        <p className="mt-2 text-text-2">
          Connect your wallet to list medical equipment, drugs or your services as medical
          personnel.
        </p>
        <Link href="/login" className="btn-primary mt-6 inline-flex">
          Connect a wallet
        </Link>
      </div>
    );
  }

  const listingsError = listingsQuery.error as ApiError | null;

  return (
    <div className="max-w-4xl">
      <div className="flex items-start gap-3">
        <div
          className="w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0"
          style={{ background: 'rgba(0,200,150,0.1)', border: '1px solid rgba(0,200,150,0.2)' }}
        >
          <Store className="w-4 h-4" style={{ color: '#00C896' }} aria-hidden />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-text-1">Seller dashboard</h1>
          <p className="mt-1 text-text-2">
            List equipment, orthodox or native drugs, or your services. Payments are held in
            Stellar escrow until the buyer confirms delivery.
          </p>
        </div>
      </div>

      <section className="mt-8 card p-6">
        <h2 className="text-lg font-semibold text-text-1">Create a listing</h2>
        <p className="mt-1 text-sm text-text-2">
          Drugs and personnel listings stay pending until an admin checks the regulatory or
          practising licence number.
        </p>
        <ListingForm sellerAddress={publicKey} onSubmit={handleCreate} />
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-text-1">Your listings</h2>

        {listingsQuery.isLoading && <p className="mt-4 text-text-2">Loading your listings…</p>}

        {listingsError && (
          <p className="mt-4 text-red-400">
            {listingsError.status === 401
              ? 'Please sign in again to see your listings.'
              : 'Could not load your listings. Try again later.'}
          </p>
        )}

        {!listingsQuery.isLoading && !listingsError && listings.length === 0 && (
          <p className="mt-4 text-text-2">You have not listed anything yet.</p>
        )}

        <ul className="mt-4 space-y-3">
          {listings.map((listing) => (
            <li key={listing.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-text-1">
                    <Link href={`/marketplace/${listing.id}`} className="hover:underline">
                      {listing.title}
                    </Link>
                  </h3>
                  <p className="mt-1 text-xs text-text-2">
                    {KIND_LABELS[listing.kind]} · {MODE_LABELS[listing.mode]}
                  </p>
                  <p className="mt-2 text-sm text-text-1">
                    {listing.unitPrice} {listing.currency}
                    {listing.mode === 'sale' && (
                      <span className="text-text-2"> · {listing.stock} in stock</span>
                    )}
                  </p>
                  {listing.regulatoryNumber && (
                    <p className="text-xs text-text-3">Reg. no: {listing.regulatoryNumber}</p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {listing.verified ? (
                    <span className="inline-flex items-center gap-1.5 text-xs text-green-400">
                      <BadgeCheck className="w-4 h-4" aria-hidden /> Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs text-amber-300">
                      <Clock3 className="w-4 h-4" aria-hidden /> Pending review
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDeactivate(listing)}
                    disabled={deactivating === listing.id}
                    className="btn-secondary inline-flex items-center gap-1.5 text-xs disabled:opacity-50"
                  >
                    {deactivating === listing.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden />
                    ) : (
                      <Power className="w-3.5 h-3.5" aria-hidden />
                    )}
                    Deactivate
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
