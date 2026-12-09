'use client';

import { useEffect, useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import {
  MAX_LISTING_IMAGES,
  MAX_LISTING_IMAGE_BYTES,
  listingImageDraft,
  listingImageError,
  type ListingImageDraft,
} from '@/lib/listingImages';

interface ImageUploaderProps {
  images: ListingImageDraft[];
  onChange: (images: ListingImageDraft[]) => void;
  disabled?: boolean;
}

/**
 * Drag-and-drop photo picker with previews and alt text. Files are checked in
 * the browser (type and size) before the listing is created; the photos are
 * uploaded once it has an id.
 */
export default function ImageUploader({ images, onChange, disabled = false }: ImageUploaderProps) {
  const [errors, setErrors] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  // Keep previews owned by this component revocable on unmount.
  const imagesRef = useRef(images);
  imagesRef.current = images;

  useEffect(
    () => () => {
      for (const image of imagesRef.current) {
        URL.revokeObjectURL(image.previewUrl);
      }
    },
    [],
  );

  function addFiles(fileList: FileList | File[] | null) {
    if (!fileList) return;
    const selected = Array.from(fileList);
    const nextErrors: string[] = [];
    const accepted: ListingImageDraft[] = [];

    for (const file of selected) {
      const error = listingImageError(file);
      if (error) {
        nextErrors.push(error);
        continue;
      }
      if (images.length + accepted.length >= MAX_LISTING_IMAGES) {
        nextErrors.push(`You can add at most ${MAX_LISTING_IMAGES} photos.`);
        break;
      }
      accepted.push(listingImageDraft(file, URL.createObjectURL(file)));
    }

    setErrors(nextErrors);
    if (accepted.length > 0) {
      onChange([...images, ...accepted]);
    }
  }

  function removeImage(id: string) {
    const image = images.find((item) => item.id === id);
    if (image) {
      URL.revokeObjectURL(image.previewUrl);
    }
    onChange(images.filter((item) => item.id !== id));
  }

  function setAlt(id: string, alt: string) {
    onChange(images.map((item) => (item.id === id ? { ...item, alt } : item)));
  }

  const full = images.length >= MAX_LISTING_IMAGES;

  return (
    <section className="space-y-3" aria-labelledby="listing-photos-label">
      <div>
        <h3 id="listing-photos-label" className="text-xs text-text-3">
          Photos ({images.length}/{MAX_LISTING_IMAGES})
        </h3>
        <p className="mt-1 text-xs text-text-2">
          JPEG, PNG or WebP, up to 5 MB each. The first photo is used as the cover.
        </p>
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled && !full) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!disabled && !full) addFiles(event.dataTransfer.files);
        }}
        className={`rounded-lg border border-dashed p-5 text-center text-sm transition-colors ${
          dragging ? 'border-green-500 bg-green-500/5' : 'border-white/15'
        }`}
      >
        <ImagePlus className="mx-auto w-6 h-6 text-text-2" aria-hidden />
        <p className="mt-2 text-text-2">
          Drag photos here, or{' '}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled || full}
            className="underline text-text-1 disabled:opacity-50"
          >
            choose files
          </button>
        </p>
        <p className="mt-1 text-xs text-text-3">
          {`${Math.round(MAX_LISTING_IMAGE_BYTES / (1024 * 1024))} MB maximum per photo`}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={disabled || full}
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = '';
          }}
          className="sr-only"
          aria-label="Choose listing photos"
        />
      </div>

      {errors.length > 0 && (
        <ul role="alert" className="space-y-1 text-xs text-red-400">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}

      {images.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {images.map((image, index) => (
            <li key={image.id} className="rounded-lg border border-white/10 p-3">
              <div className="flex items-start gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.previewUrl}
                  alt={image.alt || `Listing photo ${index + 1} preview`}
                  className="w-20 h-20 rounded object-cover"
                />
                <div className="flex-1">
                  <label className="block">
                    <span className="text-xs text-text-3">Alt text for photo {index + 1}</span>
                    <input
                      value={image.alt}
                      onChange={(event) => setAlt(image.id, event.target.value)}
                      maxLength={200}
                      placeholder="Describe what the photo shows"
                      className="input mt-1 w-full"
                    />
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => removeImage(image.id)}
                  disabled={disabled}
                  aria-label={`Remove photo ${index + 1}`}
                  className="p-1 text-text-3 hover:text-text-1 disabled:opacity-50"
                >
                  <X className="w-4 h-4" aria-hidden />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
