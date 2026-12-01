import { NextResponse } from "next/server";
import { getSettings } from "@/lib/settings";

/** Public storefront settings (no secrets) — used by cart/checkout for shipping. */
export async function GET() {
  const s = await getSettings();
  return NextResponse.json({
    whatsapp: s.whatsapp,
    freeShippingAbove: s.freeShippingAbove,
    flatRate: s.flatRate,
    codEnabled: s.codEnabled,
  });
}
