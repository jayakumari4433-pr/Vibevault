"use client";

import { useEffect, useState } from "react";

interface Shipping {
  freeShippingAbove: number;
  flatRate: number;
  codEnabled: boolean;
  whatsapp: string;
}

const FALLBACK: Shipping = {
  freeShippingAbove: 249,
  flatRate: 39,
  codEnabled: true,
  whatsapp: "910000000000",
};

/** Reads live store settings (shipping, COD, WhatsApp) for client pages. */
export function useShipping(): Shipping {
  const [s, setS] = useState<Shipping>(FALLBACK);
  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) =>
        setS({
          freeShippingAbove: Number(d.freeShippingAbove) || FALLBACK.freeShippingAbove,
          flatRate: Number(d.flatRate) || FALLBACK.flatRate,
          codEnabled: d.codEnabled ?? FALLBACK.codEnabled,
          whatsapp: d.whatsapp || FALLBACK.whatsapp,
        }),
      )
      .catch(() => {
        /* keep fallback */
      });
  }, []);
  return s;
}
