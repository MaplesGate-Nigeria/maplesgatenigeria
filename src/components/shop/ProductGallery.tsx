"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { mediaUrl } from "@/lib/media";
import type { ProductImage } from "@/lib/shop/schema";

/** Photo gallery. With no photos it shows `fallback` (the category illustration, drawn on the server). */
export function ProductGallery({ images, fallback }: { images: ProductImage[]; fallback?: ReactNode }) {
  const [current, setCurrent] = useState(0);
  const img = images[current];
  if (!img) return <div className="relative aspect-4/3 border border-navy-200 bg-paper">{fallback}</div>;

  return (
    <div>
      <div className="relative aspect-4/3 overflow-hidden border border-navy-200 bg-paper">
        <Image src={mediaUrl(img.key)} alt={img.alt} fill priority sizes="(min-width: 1024px) 58vw, 100vw" className="object-contain" />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 flex gap-3 overflow-x-auto pb-1" aria-label="Product photos">
          {images.map((im, i) => (
            <li key={im.key} className="shrink-0">
              <button
                type="button"
                onClick={() => setCurrent(i)}
                aria-label={`Show photo ${i + 1} of ${images.length}`}
                aria-current={i === current ? "true" : undefined}
                className="group relative block size-20 overflow-hidden bg-paper md:size-24"
              >
                <Image src={mediaUrl(im.key)} alt="" fill sizes="96px" className="object-cover" />
                {/* ring drawn above the photo */}
                <span
                  aria-hidden
                  className={`absolute inset-0 ${
                    i === current ? "shadow-[inset_0_0_0_2px_var(--color-signal)]" : "shadow-[inset_0_0_0_1px_var(--color-navy-200)] group-hover:shadow-[inset_0_0_0_1px_var(--color-navy-900)]"
                  }`}
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
