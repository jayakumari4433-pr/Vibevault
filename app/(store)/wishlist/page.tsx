"use client";

import Link from "next/link";
import { useWishlist } from "@/lib/wishlist";
import { useCart } from "@/lib/cart";
import { inr } from "@/lib/format";
import { Icon } from "@/components/icons";

export default function WishlistPage() {
  const { items, ready, remove, clear } = useWishlist();
  const { add, openCart } = useCart();

  function moveToCart(id: string) {
    const it = items.find((i) => i.id === id);
    if (!it) return;
    add({
      productId: it.productId,
      type: it.type,
      name: it.name,
      price: it.price,
      qty: 1,
      category: it.category,
      image: it.image,
    });
    remove(id);
    openCart();
  }

  return (
    <div className="vv-container py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow block">saved for later</span>
          <h1 className="mt-1 text-3xl font-bold text-ink sm:text-4xl">
            Your wishlist{ready && items.length > 0 ? ` · ${items.length}` : ""}
          </h1>
        </div>
        {ready && items.length > 0 && (
          <button onClick={clear} className="text-sm font-medium text-stone hover:text-clay">
            Clear all
          </button>
        )}
      </div>

      {/* empty / loading state */}
      {ready && items.length === 0 ? (
        <div className="card mt-10 flex flex-col items-center gap-4 p-12 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-cream text-clay">
            <Icon.heart width={30} height={30} fill="none" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-ink">Nothing saved yet</h2>
            <p className="mt-1 text-sm text-stone">
              Tap the heart on any mystery box to keep it here for later.
            </p>
          </div>
          <Link href="/products" className="btn btn-accent mt-1">
            Browse the boxes
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it) => (
            <div key={it.id} className="card lift group flex flex-col overflow-hidden">
              <Link href={it.href} className="relative block aspect-[4/3] overflow-hidden bg-cream">
                {it.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={it.image}
                    alt={it.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <span className="grid h-full w-full place-items-center text-stone">
                    <Icon.box width={40} height={40} />
                  </span>
                )}
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    remove(it.id);
                  }}
                  aria-label="Remove from wishlist"
                  className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-paper/90 text-clay shadow-md transition hover:bg-paper"
                >
                  <Icon.heart width={18} height={18} fill="currentColor" />
                </button>
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <Link href={it.href} className="font-display text-lg font-bold text-ink hover:text-clay">
                  {it.name}
                </Link>
                <div className="mt-1 text-xl font-bold text-gradient">{inr(it.price)}</div>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => moveToCart(it.id)}
                    className="btn btn-accent flex-1 text-sm"
                  >
                    <Icon.cart width={16} height={16} /> Add to cart
                  </button>
                  <button
                    onClick={() => remove(it.id)}
                    aria-label="Remove"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line text-stone transition hover:border-clay hover:text-clay"
                  >
                    <Icon.trash width={16} height={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
