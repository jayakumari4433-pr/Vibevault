"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { inr } from "@/lib/format";
import { Icon } from "./icons";
import { ProductMedia } from "./art/ProductMedia";
import { CouponField } from "./CouponField";
import { getProduct } from "@/lib/products";

export function CartDrawer() {
  const { items, subtotal, count, setQty, remove, isOpen, closeCart, coupon, discount, luckyGifts } = useCart();

  // lock page scroll + close on Escape while open
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeCart]);

  return (
    <>
      {/* backdrop */}
      <div
        onClick={closeCart}
        aria-hidden
        className={`fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* panel */}
      <aside
        aria-label="Your cart"
        className={`fixed right-0 top-0 z-[61] flex h-full w-[90vw] max-w-md flex-col bg-paper shadow-[var(--shadow-lift)] transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-xl font-bold text-ink">
            Your cart{count > 0 ? ` · ${count}` : ""}
          </h2>
          <button
            onClick={closeCart}
            aria-label="Close cart"
            className="rounded-full border border-line bg-paper p-2 text-ink transition-colors hover:bg-cream"
          >
            <Icon.close width={18} height={18} />
          </button>
        </div>

        {count === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-cream text-clay">
              <Icon.cart width={26} height={26} />
            </span>
            <p className="text-stone">Your cart is empty.</p>
            <button onClick={closeCart} className="btn btn-accent">
              Start shopping
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <ul className="flex flex-col gap-4">
                {items.map((item) => (
                  <li key={item.lineId} className="flex gap-3">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line">
                      <ProductMedia
                        type={item.type}
                        image={item.image ?? getProduct(item.productId)?.image}
                        alt={item.name}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold text-ink">{item.name}</div>
                      {item.category && <div className="text-xs text-stone">{item.category}</div>}
                      {item.note && <div className="truncate text-xs italic text-mute">“{item.note}”</div>}
                      <div className="mt-2 flex items-center gap-2">
                        <div className="inline-flex items-center rounded-full border border-line">
                          <button
                            onClick={() => setQty(item.lineId, item.qty - 1)}
                            className="px-2.5 py-1 text-stone transition-colors hover:text-ink"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="w-6 text-center text-sm font-semibold text-ink">{item.qty}</span>
                          <button
                            onClick={() => setQty(item.lineId, item.qty + 1)}
                            className="px-2.5 py-1 text-stone transition-colors hover:text-ink"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => remove(item.lineId)}
                          className="ml-auto text-mute transition-colors hover:text-clay"
                          aria-label="Remove item"
                        >
                          <Icon.trash width={16} height={16} />
                        </button>
                      </div>
                    </div>
                    <div className="shrink-0 text-sm font-bold text-ink">{inr(item.price * item.qty)}</div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 border-t border-line p-5">
              {luckyGifts > 0 && (
                <div className="flex items-center gap-2 rounded-xl bg-[var(--accent-soft)] px-3 py-2 text-sm text-ink">
                  <span className="text-base">🎁</span>
                  <span>
                    <span className="font-bold">{luckyGifts} surprise gift{luckyGifts === 1 ? "" : "s"}</span> unlocked · free
                  </span>
                </div>
              )}
              <CouponField />
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-stone">Subtotal</span>
                  <span className="font-semibold text-ink">{inr(subtotal)}</span>
                </div>
                {discount > 0 && coupon && (
                  <div className="flex items-center justify-between text-sm text-clay">
                    <span>Discount ({coupon.code})</span>
                    <span>−{inr(discount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-0.5">
                  <span className="text-sm text-stone">Total</span>
                  <span className="text-lg font-bold text-ink">{inr(Math.max(0, subtotal - discount))}</span>
                </div>
              </div>
              <p className="text-xs text-mute">Shipping &amp; taxes calculated at checkout.</p>
              <div className="flex gap-2">
                <Link href="/cart" onClick={closeCart} className="btn btn-ghost flex-1">
                  View cart
                </Link>
                <Link href="/checkout" onClick={closeCart} className="btn btn-accent flex-1">
                  Checkout
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
