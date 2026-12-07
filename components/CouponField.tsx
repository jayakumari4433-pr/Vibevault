"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart";
import { inr } from "@/lib/format";
import { Icon } from "./icons";

export function CouponField() {
  const { coupon, discount, couponBelowMin, applyCoupon, removeCoupon } = useCart();
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function apply() {
    if (!code.trim()) return;
    setBusy(true);
    setMsg("");
    const r = await applyCoupon(code.trim());
    if (r.ok) setCode("");
    else setMsg(r.message ?? "That code isn't valid.");
    setBusy(false);
  }

  if (coupon) {
    return (
      <div className="rounded-xl border border-line bg-cream px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-sm">
            <Icon.tag width={15} height={15} className="text-clay" />
            <span className="font-bold text-ink">{coupon.code}</span>
            <span className="text-stone">
              · {coupon.label}
              {discount > 0 ? ` (−${inr(discount)})` : ""}
            </span>
          </span>
          <button onClick={removeCoupon} className="text-xs font-semibold text-mute transition-colors hover:text-clay">
            Remove
          </button>
        </div>
        {couponBelowMin && (
          <p className="mt-1 text-xs text-clay">Spend {inr(coupon.minOrder)} to use this code.</p>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-2">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              apply();
            }
          }}
          placeholder="Promo code"
          aria-label="Promo code"
          className="field flex-1 uppercase placeholder:normal-case"
        />
        <button onClick={apply} disabled={busy || !code.trim()} className="btn btn-ghost shrink-0 px-4">
          {busy ? "…" : "Apply"}
        </button>
      </div>
      {msg && <p className="mt-1.5 text-xs text-clay">{msg}</p>}
    </div>
  );
}
