import type {
  CreateMarketplaceListingPayload,
  ListingKind,
  TradeMode,
} from '@/services/api.service';

/** Trade modes the API and contract accept for each listing kind. */
export const LISTING_MODES: Record<ListingKind, readonly TradeMode[]> = {
  equipment: ['sale', 'rental'],
  orthodox_drug: ['sale'],
  native_drug: ['sale'],
  personnel: ['hire'],
};

export const KIND_LABELS: Record<ListingKind, string> = {
  equipment: 'Medical equipment',
  orthodox_drug: 'Orthodox drug',
  native_drug: 'Native drug',
  personnel: 'Medical personnel',
};

export const MODE_LABELS: Record<TradeMode, string> = {
  sale: 'For sale',
  rental: 'For rent / day',
  hire: 'For hire / shift',
};

/** Seller wallets are Stellar public keys: `G` followed by 55 base-32 chars. */
export const SELLER_ADDRESS_PATTERN = /^G[A-Z2-7]{55}$/;

/** Raw form fields, kept as strings so the form can be edited freely. */
export interface ListingDraft {
  kind: ListingKind;
  mode: TradeMode;
  title: string;
  description: string;
  unitPrice: string;
  currency: string;
  stock: string;
  location: string;
  regulatoryNumber: string;
}

export type ListingDraftErrors = Partial<Record<keyof ListingDraft, string>>;

export function emptyListingDraft(): ListingDraft {
  return {
    kind: 'equipment',
    mode: 'sale',
    title: '',
    description: '',
    unitPrice: '',
    currency: 'USDC',
    stock: '',
    location: '',
    regulatoryNumber: '',
  };
}

/** Validate a draft against the API DTO and the contract's mode rules. */
export function validateListingDraft(draft: ListingDraft): ListingDraftErrors {
  const errors: ListingDraftErrors = {};

  const title = draft.title.trim();
  if (!title) {
    errors.title = 'Enter a title for the listing.';
  } else if (title.length > 120) {
    errors.title = 'Titles are limited to 120 characters.';
  }

  if (draft.description.trim().length > 2_000) {
    errors.description = 'Descriptions are limited to 2,000 characters.';
  }

  if (!LISTING_MODES[draft.kind].includes(draft.mode)) {
    errors.mode = `${KIND_LABELS[draft.kind]} listings cannot use ${MODE_LABELS[draft.mode]}.`;
  }

  const unitPrice = draft.unitPrice.trim();
  if (!/^\d+(\.\d+)?$/.test(unitPrice)) {
    errors.unitPrice = 'Enter a price as a number, e.g. 12.50.';
  } else if (Number(unitPrice) <= 0) {
    errors.unitPrice = 'The price must be greater than zero.';
  }

  if (draft.mode === 'sale') {
    const stock = draft.stock.trim();
    if (!/^\d+$/.test(stock)) {
      errors.stock = 'Enter the number of items in stock.';
    }
  }

  return errors;
}

/** Build the API payload, dropping blank optional fields. */
export function buildListingPayload(
  draft: ListingDraft,
  sellerAddress: string,
): CreateMarketplaceListingPayload {
  const payload: CreateMarketplaceListingPayload = {
    kind: draft.kind,
    mode: draft.mode,
    title: draft.title.trim(),
    unitPrice: draft.unitPrice.trim(),
    sellerStellarAddress: sellerAddress.trim(),
  };

  const description = draft.description.trim();
  if (description) payload.description = description;

  const currency = draft.currency.trim();
  if (currency) payload.currency = currency.toUpperCase();

  if (draft.mode === 'sale') payload.stock = Number(draft.stock.trim());

  const location = draft.location.trim();
  if (location) payload.location = location;

  const regulatoryNumber = draft.regulatoryNumber.trim();
  if (regulatoryNumber) payload.regulatoryNumber = regulatoryNumber;

  return payload;
}
