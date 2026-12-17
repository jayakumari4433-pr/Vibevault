"use client";

import { useWishlist, type WishlistItem } from "@/lib/wishlist";
import { Icon } from "./icons";

/** Circular heart toggle — fills in burgundy when the item is saved. */
export function WishlistButton({
  item,
  size = 48,
}: {
  item: WishlistItem;
  size?: number;
}) {
  const { has, toggle, ready } = useWishlist();
  const active = ready && has(item.id);

  return (
    <button
      type="button"
      onClick={() => toggle(item)}
      aria-pressed={active}
      aria-label={active ? "Remove from wishlist" : "Save to wishlist"}
      title={active ? "Saved — tap to remove" : "Save to wishlist"}
      className={`grid shrink-0 place-items-center rounded-full border transition-all duration-200 hover:-translate-y-0.5 ${
        active
          ? "border-clay bg-clay/10 text-clay"
          : "border-line bg-paper text-stone hover:border-clay hover:text-clay"
      }`}
      style={{ width: size, height: size }}
    >
      <Icon.heart width={20} height={20} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
