/** Photos a seller may attach to a listing (API: max 5, 5 MB each). */
export const MAX_LISTING_IMAGES = 5;
export const MAX_LISTING_IMAGE_BYTES = 5 * 1024 * 1024;
export const LISTING_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export interface ListingImageDraft {
  id: string;
  file: File;
  /** Object URL used for the local preview. */
  previewUrl: string;
  /** Alt text read by screen readers on the listing gallery. */
  alt: string;
}

let nextImageId = 0;

export function listingImageDraft(file: File, previewUrl: string): ListingImageDraft {
  nextImageId += 1;
  return { id: `image-${nextImageId}`, file, previewUrl, alt: '' };
}

/**
 * Why `file` cannot be a listing photo, or `null` when it is acceptable.
 * Mirrors the API's checks so the seller hears about a bad file immediately.
 */
export function listingImageError(file: File): string | null {
  if (!(LISTING_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return `${file.name} is not a JPEG, PNG or WebP image.`;
  }
  if (file.size > MAX_LISTING_IMAGE_BYTES) {
    return `${file.name} is larger than 5 MB.`;
  }
  return null;
}
