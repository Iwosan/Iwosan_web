'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface GalleryImage {
  url: string;
  alt: string;
}

interface ListingGalleryProps {
  images: GalleryImage[];
  /** Used in the live region and as a fallback alt prefix. */
  title: string;
}

/**
 * Photo gallery with thumbnails. The main image can be changed with the
 * arrow keys (Home/End jump to the first/last photo), and every change is
 * announced to screen readers.
 */
export default function ListingGallery({ images, title }: ListingGalleryProps) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return null;
  }

  const current = images[Math.min(active, images.length - 1)];
  if (!current) {
    return null;
  }

  function go(delta: number) {
    setActive((index) => (index + delta + images.length) % images.length);
  }

  return (
    <figure className="mt-6">
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label={`${title} photos`}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') {
            event.preventDefault();
            go(1);
          } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            go(-1);
          } else if (event.key === 'Home') {
            event.preventDefault();
            setActive(0);
          } else if (event.key === 'End') {
            event.preventDefault();
            setActive(images.length - 1);
          }
        }}
        className="relative rounded-xl overflow-hidden border border-white/10 bg-black/20"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.url}
          alt={current.alt || `${title} — photo ${active + 1}`}
          className="w-full max-h-[420px] object-contain"
        />
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous photo"
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next photo"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
            >
              <ChevronRight className="w-5 h-5" aria-hidden />
            </button>
          </>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        Photo {active + 1} of {images.length}
      </p>

      {images.length > 1 && (
        <ol className="mt-3 flex flex-wrap gap-2">
          {images.map((image, index) => (
            <li key={image.url}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show photo ${index + 1}`}
                aria-current={index === active}
                className={`block rounded overflow-hidden border-2 ${
                  index === active ? 'border-green-500' : 'border-transparent'
                }`}
              >
                {/* Decorative: the button's aria-label describes the action. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.url} alt="" className="w-16 h-16 object-cover" />
              </button>
            </li>
          ))}
        </ol>
      )}
    </figure>
  );
}
