"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { VibeBox } from "./VibeBoxes";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { inr } from "@/lib/format";
import { Stars } from "./Stars";
import { Icon } from "./icons";

// Demo ratings per theme (swap for real aggregates later).
const RATINGS: Record<string, { rating: number; reviews: number }> = {
  "dark-romance": { rating: 4.9, reviews: 128 },
  fairycore: { rating: 4.8, reviews: 94 },
  beach: { rating: 4.8, reviews: 86 },
  celestial: { rating: 4.9, reviews: 72 },
  boho: { rating: 4.8, reviews: 66 },
  cottagecore: { rating: 4.7, reviews: 59 },
  mermaid: { rating: 4.8, reviews: 52 },
  royalcore: { rating: 4.9, reviews: 48 },
  coquette: { rating: 4.8, reviews: 41 },
  "mystic-nature": { rating: 4.8, reviews: 37 },
};
const rateOf = (slug: string) => RATINGS[slug] ?? { rating: 4.8, reviews: 40 };

type Sort = "popular" | "price-asc" | "price-desc" | "rating";

export function MysteryBoxShop({ boxes }: { boxes: VibeBox[] }) {
  const { add, openCart } = useCart();
  const { has, toggle } = useWishlist();
  const priceMin = boxes.length ? Math.min(...boxes.map((v) => v.price)) : 0;
  const priceMax = boxes.length ? Math.max(...boxes.map((v) => v.price)) : 0;
  const [themes, setThemes] = useState<Set<string>>(new Set());
  const [maxPrice, setMaxPrice] = useState(priceMax);
  const [sort, setSort] = useState<Sort>("popular");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // "Surprise me" — a featured box that rotates on every visit and can be
  // re-rolled, so it's never stuck on the same one.
  const [pickIdx, setPickIdx] = useState(0);
  useEffect(() => {
    if (boxes.length) setPickIdx(Math.floor(Math.random() * boxes.length));
  }, [boxes.length]);
  const reroll = () => {
    if (boxes.length < 2) return;
    let n = pickIdx;
    while (n === pickIdx) n = Math.floor(Math.random() * boxes.length);
    setPickIdx(n);
  };
  const featured = boxes[pickIdx] ?? boxes[0];

  const list = useMemo(() => {
    let r = boxes.filter((v) => v.price <= maxPrice);
    if (themes.size) r = r.filter((v) => themes.has(v.slug));
    if (sort === "price-asc") r = [...r].sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") r = [...r].sort((a, b) => b.price - a.price);
    else if (sort === "rating") r = [...r].sort((a, b) => rateOf(b.slug).reviews - rateOf(a.slug).reviews);
    return r;
  }, [boxes, themes, maxPrice, sort]);

  function toggleTheme(slug: string) {
    setThemes((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  return (
    <>
    <div className="vv-container grid gap-8 py-12 lg:grid-cols-[16rem_1fr]">
      {/* ── sidebar ─────────────────────────── */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <button
          onClick={() => setFiltersOpen((v) => !v)}
          className="btn btn-ghost mb-3 w-full lg:hidden"
        >
          <Icon.tag width={16} height={16} /> {filtersOpen ? "Hide filters" : "Filter & sort"}
        </button>
        <div className={`card p-5 ${filtersOpen ? "block" : "hidden"} lg:block`}>
          <div className="flex items-center gap-2 border-b border-line pb-3">
            <Icon.tag width={16} height={16} className="text-clay" />
            <h2 className="font-display text-lg font-bold text-ink">Filter by</h2>
          </div>

          {/* theme */}
          <div className="mt-4">
            <div className="text-xs font-bold uppercase tracking-wide text-ink">Theme</div>
            <div className="mt-3 space-y-2.5">
              {boxes.map((v) => (
                <label key={v.slug} className="flex cursor-pointer items-center gap-2.5 text-sm text-stone hover:text-ink">
                  <input
                    type="checkbox"
                    checked={themes.has(v.slug)}
                    onChange={() => toggleTheme(v.slug)}
                    className="h-4 w-4 shrink-0 accent-[var(--color-clay)]"
                  />
                  <span className="flex-1">{v.name.split(" / ")[0]}</span>
                  <span className="text-xs text-mute">(1)</span>
                </label>
              ))}
            </div>
          </div>

          {/* price */}
          <div className="mt-6 border-t border-line pt-4">
            <div className="text-xs font-bold uppercase tracking-wide text-ink">Price</div>
            <input
              type="range"
              min={priceMin}
              max={priceMax}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="mt-3 w-full accent-[var(--color-clay)]"
            />
            <div className="mt-1 text-sm font-medium text-ink">{inr(priceMin)} — {inr(maxPrice)}</div>
          </div>

          {/* availability */}
          <div className="mt-6 border-t border-line pt-4">
            <div className="text-xs font-bold uppercase tracking-wide text-ink">Availability</div>
            <label className="mt-3 flex items-center gap-2.5 text-sm text-stone">
              <input type="checkbox" checked readOnly className="h-4 w-4 accent-[var(--color-clay)]" />
              In stock ({boxes.length})
            </label>
          </div>

          {(themes.size > 0 || maxPrice < priceMax) && (
            <button
              onClick={() => { setThemes(new Set()); setMaxPrice(priceMax); }}
              className="mt-5 text-sm font-semibold text-clay hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </aside>

      {/* ── products ────────────────────────── */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-ink">
            All boxes <span className="text-stone">({list.length})</span>
          </h2>
          <label className="flex items-center gap-2 text-sm text-stone">
            Sort by
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="rounded-lg border border-line bg-paper px-3 py-1.5 font-medium text-ink outline-none focus:border-clay"
            >
              <option value="popular">Popular</option>
              <option value="rating">Most reviewed</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </label>
        </div>

        {list.length === 0 ? (
          <div className="mt-10 rounded-[var(--radius-soft)] border border-dashed border-line p-12 text-center text-stone">
            No boxes match your filters.{" "}
            <button onClick={() => { setThemes(new Set()); setMaxPrice(priceMax); }} className="font-semibold text-clay hover:underline">Clear filters</button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((v) => {
              const id = `vibe-${v.slug}-${v.price}`;
              const name = `${v.name.split(" / ")[0]} Mystery Box`;
              const { rating, reviews } = rateOf(v.slug);
              const saved = has(id);
              return (
                <div key={v.slug} className="card lift group flex flex-col overflow-hidden">
                  <Link href={`/vibe/${v.slug}`} className="relative block aspect-square overflow-hidden bg-cream">
                    {v.img && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={v.img} alt={name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    )}
                  </Link>
                  <button
                    onClick={() => toggle({ id, productId: id, name, price: v.price, href: `/vibe/${v.slug}`, image: v.img, type: "jewellery", category: name })}
                    aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
                    className={`absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full shadow-sm backdrop-blur transition ${saved ? "bg-clay text-white" : "bg-paper/90 text-stone hover:text-clay"}`}
                  >
                    <Icon.heart width={16} height={16} fill={saved ? "currentColor" : "none"} />
                  </button>
                  <div className="relative flex flex-1 flex-col p-4">
                    <Link href={`/vibe/${v.slug}`} className="font-display text-base font-bold leading-tight text-ink hover:text-clay">
                      {name}
                    </Link>
                    <div className="mt-1.5 flex items-center gap-1.5 text-xs text-stone">
                      <Stars rating={rating} size={13} /> <span className="font-semibold text-ink">{rating}</span> ({reviews})
                    </div>
                    <div className="mt-auto flex items-end justify-between pt-3">
                      <div className="text-lg font-bold text-ink">from {inr(v.price)}</div>
                      <button
                        onClick={() => { add({ productId: id, type: "jewellery", name, price: v.price, qty: 1, category: name, image: v.img }); openCart(); }}
                        aria-label={`Add ${name} to cart`}
                        className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white shadow-md transition hover:-translate-y-0.5"
                        style={{ background: "linear-gradient(135deg, var(--color-clay), var(--color-clay-deep))" }}
                      >
                        <Icon.cart width={17} height={17} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>

    {/* ── "let fate pick" — full-width band ─────────────── */}
    {featured && (
      <section className="relative overflow-hidden border-y border-line surface-cream">
        {/* soft decorative glows so the band isn't flat */}
        <div className="pointer-events-none absolute inset-0 opacity-70">
          <div className="absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full blur-3xl" style={{ background: "color-mix(in srgb, var(--color-gold) 22%, transparent)" }} />
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full blur-3xl" style={{ background: "color-mix(in srgb, var(--color-clay) 18%, transparent)" }} />
        </div>
        <div className="vv-container relative py-14 md:py-16">
          <div className="mx-auto grid max-w-4xl items-center gap-8 md:grid-cols-[1fr_17rem]">
          <div className="text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1 text-xs font-semibold uppercase tracking-wide text-clay shadow-sm">
              <Icon.sparkle width={13} height={13} /> Can&apos;t decide?
            </span>
            <h3 className="mt-4 font-display text-2xl font-bold text-ink sm:text-3xl md:text-4xl">
              Let fate pick your box
            </h3>
            <p className="mx-auto mt-3 max-w-xl text-stone md:mx-0">
              Right now we&apos;re loving the{" "}
              <span className="font-semibold text-ink">
                {featured.name.split(" / ")[0]} Mystery Box
              </span>{" "}
              — from {inr(featured.price)}. Not your mood? Give it a shuffle and
              let the surprise choose you.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 md:justify-start">
              <Link href={`/vibe/${featured.slug}`} className="btn btn-accent">
                Open this box <Icon.arrow width={16} height={16} />
              </Link>
              <button
                type="button"
                onClick={reroll}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-5 py-2.5 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:border-clay hover:text-clay"
              >
                <Icon.refresh width={15} height={15} /> Surprise me
              </button>
            </div>
          </div>

          {/* rotating preview image */}
          <Link
            href={`/vibe/${featured.slug}`}
            className="group relative mx-auto block aspect-square w-56 shrink-0 overflow-hidden rounded-[var(--radius-soft)] shadow-[var(--shadow-lift)] sm:w-64 md:w-full"
            style={{ background: `linear-gradient(135deg, ${featured.from}, ${featured.deep})` }}
            aria-label={`Open the ${featured.name.split(" / ")[0]} Mystery Box`}
          >
            {featured.img && (
              <img
                src={featured.img}
                alt={`${featured.name.split(" / ")[0]} Mystery Box`}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            )}
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-4 pb-3 pt-8 text-left text-sm font-semibold text-white">
              {featured.name.split(" / ")[0]} Mystery Box
            </span>
          </Link>
          </div>
        </div>
      </section>
    )}
    </>
  );
}
