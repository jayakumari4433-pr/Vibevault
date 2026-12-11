"use client";

import { useState } from "react";

export function VibeGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const n = images.length;
  const main = images[active] ?? images[0];
  const go = (d: number) => setActive((a) => (a + d + n) % n);

  return (
    <div>
      <div className="relative overflow-hidden rounded-[var(--radius-soft)] border border-line bg-cream shadow-[var(--shadow-soft)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={main} alt={name} className="aspect-[4/3] w-full object-cover" />
        {n > 1 && (
          <>
            <button onClick={() => go(-1)} aria-label="Previous image" className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-paper/90 text-ink shadow-md transition hover:bg-paper">‹</button>
            <button onClick={() => go(1)} aria-label="Next image" className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-paper/90 text-ink shadow-md transition hover:bg-paper">›</button>
          </>
        )}
      </div>
      {n > 1 && (
        <div className="mt-3 grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(n, 6)}, minmax(0,1fr))` }}>
          {images.map((im, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              aria-label={`View image ${i + 1}`}
              className={`overflow-hidden rounded-xl border-2 transition-colors ${i === active ? "border-clay" : "border-line hover:border-stone/40"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={im} alt="" className="aspect-square w-full bg-cream object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
