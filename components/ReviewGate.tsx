"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { ReviewForm } from "./ReviewForm";
import { Icon } from "./icons";

type Gate = "checking" | "bought" | "not-bought";

/**
 * Only customers who actually ordered *this* box can write a review.
 * Not logged in → prompt to log in. Logged in but no matching order → explain why.
 * Logged in with a matching order → show the review form (prefilled, verified).
 */
export function ReviewGate({ product }: { product: string }) {
  const { user, ready } = useAuth();
  const [gate, setGate] = useState<Gate>("checking");
  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    if (!ready || !user?.email) return;
    let active = true;
    setGate("checking");
    fetch("/api/my-orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: user.email }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        const target = product.trim().toLowerCase();
        const match = (d.orders ?? []).find((o: { id: string; items?: { name: string }[] }) =>
          (o.items ?? []).some((i) => String(i.name).trim().toLowerCase() === target),
        );
        if (match) {
          setOrderId(match.id);
          setGate("bought");
        } else {
          setGate("not-bought");
        }
      })
      .catch(() => active && setGate("not-bought"));
    return () => {
      active = false;
    };
  }, [ready, user?.email, product]);

  // not logged in — invite to log in
  if (ready && !user) {
    return (
      <div className="card flex flex-col items-start gap-3 p-6 md:p-7">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-cream text-clay">
          <Icon.lock width={20} height={20} />
        </span>
        <h3 className="font-display text-lg font-bold text-ink">Reviews come from real buyers</h3>
        <p className="text-sm leading-relaxed text-stone">
          To keep reviews honest, only customers who&apos;ve ordered this box can write one.
          Log in to check your orders and share your thoughts.
        </p>
        <Link href="/login" className="btn btn-accent mt-1">Log in</Link>
      </div>
    );
  }

  if (!ready || gate === "checking") {
    return <div className="card p-6 text-sm text-mute">Checking your orders…</div>;
  }

  // logged in but hasn't bought this box
  if (gate === "not-bought") {
    return (
      <div className="card flex flex-col items-start gap-3 p-6 md:p-7">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-cream text-clay">
          <Icon.lock width={20} height={20} />
        </span>
        <h3 className="font-display text-lg font-bold text-ink">Only buyers can review this box</h3>
        <p className="text-sm leading-relaxed text-stone">
          We keep it real — reviews are for people who&apos;ve actually unboxed it. Once your order
          arrives, come back here and tell everyone how it felt.
        </p>
        <div className="mt-1 flex flex-wrap gap-2">
          <Link href="#top" className="btn btn-accent">Order this box</Link>
          <Link href="/account" className="btn btn-ghost">My orders</Link>
        </div>
      </div>
    );
  }

  // verified buyer — show the form
  return (
    <div>
      <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-clay">
        <Icon.check width={13} height={13} /> Verified buyer
      </p>
      <ReviewForm
        product={product}
        orderId={orderId}
        defaultName={user?.name ?? ""}
        defaultEmail={user?.email ?? ""}
      />
    </div>
  );
}
