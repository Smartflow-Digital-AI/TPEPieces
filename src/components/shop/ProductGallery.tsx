"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProductImage } from "@/lib/shop/types";

/**
 * Product gallery: one large frame, thumbnails underneath.
 *
 * The large image is `priority` because on a product page it is the largest
 * contentful paint — the thing the Core Web Vitals score is actually
 * measuring.
 */
export function ProductGallery({
  images,
  name,
}: {
  images: ProductImage[];
  name: string;
}) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="grid aspect-square place-items-center bg-ink-2">
        <span className="micro">No photography yet</span>
      </div>
    );
  }

  const current = images[Math.min(active, images.length - 1)];

  return (
    <div>
      <div className="card-media">
        <Image
          key={current.id}
          src={current.src}
          alt={current.alt || name}
          width={current.width}
          height={current.height}
          sizes="(min-width: 1024px) 55vw, 100vw"
          priority
          className="h-full w-full object-cover"
        />
      </div>

      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6">
          {images.map((img, i) => (
            <button
              key={img.id}
              className="thumb"
              data-on={i === active}
              onClick={() => setActive(i)}
              aria-label={`View image ${i + 1} of ${images.length}`}
              aria-current={i === active}
            >
              <Image
                src={img.src}
                alt=""
                width={200}
                height={200}
                sizes="120px"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
