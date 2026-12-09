'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import ImageUploader from './ImageUploader';
import type { ListingImageDraft } from '@/lib/listingImages';
import {
  KIND_LABELS,
  LISTING_MODES,
  MODE_LABELS,
  SELLER_ADDRESS_PATTERN,
  buildListingPayload,
  emptyListingDraft,
  validateListingDraft,
  type ListingDraft,
  type ListingDraftErrors,
} from '@/lib/listingValidation';
import type {
  CreateMarketplaceListingPayload,
  ListingKind,
  TradeMode,
} from '@/services/api.service';

interface ListingFormProps {
  sellerAddress: string;
  /** Create the listing, then upload the photos once it has an id. */
  onSubmit: (
    payload: CreateMarketplaceListingPayload,
    images: ListingImageDraft[],
  ) => Promise<void>;
}

export default function ListingForm({ sellerAddress, onSubmit }: ListingFormProps) {
  const [draft, setDraft] = useState<ListingDraft>(emptyListingDraft);
  const [images, setImages] = useState<ListingImageDraft[]>([]);
  const [errors, setErrors] = useState<ListingDraftErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof ListingDraft>(field: K, value: ListingDraft[K]) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function handleKindChange(kind: ListingKind) {
    // Only offer modes the API and contract allow for this kind.
    const mode = LISTING_MODES[kind][0] ?? 'sale';
    setDraft((current) => ({ ...current, kind, mode }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!SELLER_ADDRESS_PATTERN.test(sellerAddress)) {
      setFormError('Connect a Stellar wallet (G…) to publish listings.');
      return;
    }
    const nextErrors = validateListingDraft(draft);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setFormError(null);
    setSubmitting(true);
    try {
      await onSubmit(buildListingPayload(draft, sellerAddress), images);
      setDraft(emptyListingDraft());
      for (const image of images) {
        URL.revokeObjectURL(image.previewUrl);
      }
      setImages([]);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Could not create the listing. Try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs text-text-3">What are you listing?</span>
          <select
            value={draft.kind}
            onChange={(event) => handleKindChange(event.target.value as ListingKind)}
            className="input mt-1 w-full"
          >
            {(Object.keys(KIND_LABELS) as ListingKind[]).map((kind) => (
              <option key={kind} value={kind}>
                {KIND_LABELS[kind]}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-xs text-text-3">Trade mode</span>
          <select
            value={draft.mode}
            onChange={(event) => update('mode', event.target.value as TradeMode)}
            className="input mt-1 w-full"
            aria-invalid={Boolean(errors.mode)}
          >
            {LISTING_MODES[draft.kind].map((mode) => (
              <option key={mode} value={mode}>
                {MODE_LABELS[mode]}
              </option>
            ))}
          </select>
          {errors.mode && <span className="mt-1 block text-xs text-red-400">{errors.mode}</span>}
        </label>
      </div>

      <label className="block">
        <span className="text-xs text-text-3">Title</span>
        <input
          required
          maxLength={120}
          value={draft.title}
          onChange={(event) => update('title', event.target.value)}
          placeholder="e.g. Electric hospital bed"
          className="input mt-1 w-full"
          aria-invalid={Boolean(errors.title)}
        />
        {errors.title && <span className="mt-1 block text-xs text-red-400">{errors.title}</span>}
      </label>

      <label className="block">
        <span className="text-xs text-text-3">Description (optional)</span>
        <textarea
          rows={4}
          maxLength={2000}
          value={draft.description}
          onChange={(event) => update('description', event.target.value)}
          placeholder="Condition, what is included, delivery options…"
          className="input mt-1 w-full"
        />
        {errors.description && (
          <span className="mt-1 block text-xs text-red-400">{errors.description}</span>
        )}
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="text-xs text-text-3">
            {draft.mode === 'sale' ? 'Price per item' : 'Price per day / shift'}
          </span>
          <input
            required
            inputMode="decimal"
            value={draft.unitPrice}
            onChange={(event) => update('unitPrice', event.target.value)}
            placeholder="12.50"
            className="input mt-1 w-full"
            aria-invalid={Boolean(errors.unitPrice)}
          />
          {errors.unitPrice && (
            <span className="mt-1 block text-xs text-red-400">{errors.unitPrice}</span>
          )}
        </label>

        <label className="block">
          <span className="text-xs text-text-3">Currency</span>
          <input
            maxLength={12}
            value={draft.currency}
            onChange={(event) => update('currency', event.target.value)}
            placeholder="USDC"
            className="input mt-1 w-full"
          />
        </label>

        {draft.mode === 'sale' && (
          <label className="block">
            <span className="text-xs text-text-3">Items in stock</span>
            <input
              required
              type="number"
              min={0}
              step={1}
              value={draft.stock}
              onChange={(event) => update('stock', event.target.value)}
              placeholder="10"
              className="input mt-1 w-full"
              aria-invalid={Boolean(errors.stock)}
            />
            {errors.stock && (
              <span className="mt-1 block text-xs text-red-400">{errors.stock}</span>
            )}
          </label>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs text-text-3">Location (optional)</span>
          <input
            value={draft.location}
            onChange={(event) => update('location', event.target.value)}
            placeholder="Lagos, Nigeria"
            className="input mt-1 w-full"
          />
        </label>

        <label className="block">
          <span className="text-xs text-text-3">
            Regulatory / licence number (optional)
          </span>
          <input
            value={draft.regulatoryNumber}
            onChange={(event) => update('regulatoryNumber', event.target.value)}
            placeholder="NAFDAC or practising licence number"
            className="input mt-1 w-full"
          />
        </label>
      </div>

      <ImageUploader images={images} onChange={setImages} disabled={submitting} />

      {formError && (
        <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-primary inline-flex items-center gap-2 disabled:opacity-50"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden />}
        {submitting ? 'Publishing…' : 'Publish listing'}
      </button>
    </form>
  );
}
