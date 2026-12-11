"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { CartItem } from "./types";

type NewItem = Omit<CartItem, "lineId">;

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (item: NewItem) => void;
  remove: (lineId: string) => void;
  setQty: (lineId: string, qty: number) => void;
  clear: () => void;
  ready: boolean;
  // mini-cart drawer
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  // promo code (shared across cart, mini-cart, checkout)
  coupon: AppliedCoupon | null;
  discount: number;
  couponBelowMin: boolean;
  applyCoupon: (code: string) => Promise<{ ok: boolean; message?: string }>;
  removeCoupon: () => void;
  // lucky-draw surprise gifts
  luckyGifts: number;
  setLuckyGifts: (n: number) => void;
}

const LUCKY_KEY = "vibevault.lucky";

export interface AppliedCoupon {
  code: string;
  label: string;
  type: "percent" | "flat";
  value: number;
  minOrder: number;
}

const COUPON_KEY = "vibevault.coupon";

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "vibevault.cart.v2";

function signature(i: NewItem) {
  return [i.productId, i.price, i.vibe, i.colour, i.note, i.category].join("|");
}

function newLineId() {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  } catch {
    /* fall through */
  }
  return `line-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [luckyGifts, setLuckyGiftsState] = useState(0);
  const setLuckyGifts = useCallback((n: number) => {
    setLuckyGiftsState(n);
    try {
      localStorage.setItem(LUCKY_KEY, String(n));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setItems(JSON.parse(raw));
      const rawC = localStorage.getItem(COUPON_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (rawC) setCoupon(JSON.parse(rawC));
      const rawL = localStorage.getItem(LUCKY_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (rawL) setLuckyGiftsState(Number(rawL) || 0);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable */
    }
  }, [items, ready]);

  useEffect(() => {
    if (!ready) return;
    try {
      if (coupon) localStorage.setItem(COUPON_KEY, JSON.stringify(coupon));
      else localStorage.removeItem(COUPON_KEY);
    } catch {
      /* storage unavailable */
    }
  }, [coupon, ready]);

  const add = useCallback((item: NewItem) => {
    setItems((prev) => {
      const sig = signature(item);
      const existing = prev.find((i) => signature(i) === sig);
      if (existing) {
        return prev.map((i) =>
          i.lineId === existing.lineId ? { ...i, qty: i.qty + item.qty } : i,
        );
      }
      return [...prev, { ...item, lineId: newLineId() }];
    });
  }, []);

  const remove = useCallback((lineId: string) => {
    setItems((prev) => prev.filter((i) => i.lineId !== lineId));
  }, []);

  const setQty = useCallback((lineId: string, qty: number) => {
    setItems((prev) =>
      prev
        .map((i) => (i.lineId === lineId ? { ...i, qty: Math.max(0, qty) } : i))
        .filter((i) => i.qty > 0),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  const applyCoupon = useCallback(
    async (code: string): Promise<{ ok: boolean; message?: string }> => {
      const sub = items.reduce((s, i) => s + i.price * i.qty, 0);
      try {
        const r = await fetch("/api/coupon", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, subtotal: sub }),
        });
        const d = await r.json();
        if (d.ok) {
          setCoupon({
            code: d.code,
            label: d.label,
            type: d.type,
            value: d.value,
            minOrder: d.minOrder ?? 0,
          });
          return { ok: true };
        }
        return { ok: false, message: d.message ?? "That code isn't valid." };
      } catch {
        return { ok: false, message: "Couldn't check that code." };
      }
    },
    [items],
  );

  const removeCoupon = useCallback(() => setCoupon(null), []);

  const couponBelowMin = !!coupon && subtotal < coupon.minOrder;
  const discount =
    coupon && !couponBelowMin
      ? Math.min(
          coupon.type === "percent" ? Math.round((subtotal * coupon.value) / 100) : coupon.value,
          subtotal,
        )
      : 0;

  return (
    <CartContext.Provider
      value={{
        items, count, subtotal, add, remove, setQty, clear, ready,
        isOpen, openCart, closeCart,
        coupon, discount, couponBelowMin, applyCoupon, removeCoupon,
        luckyGifts, setLuckyGifts,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within <CartProvider>");
  return ctx;
}
