import "server-only";
import { supabaseAdmin, supabaseConfigured } from "./supabase/admin";

export interface StoreSettings {
  whatsapp: string; // digits only, e.g. "918091737843"
  freeShippingAbove: number;
  flatRate: number;
  codEnabled: boolean;
  autosend: boolean;
  pickup: { business: string; address: string; city: string; pincode: string };
}

export const DEFAULT_SETTINGS: StoreSettings = {
  whatsapp: "910000000000",
  freeShippingAbove: 249,
  flatRate: 39,
  codEnabled: true,
  autosend: true,
  pickup: { business: "Clue & Charm", address: "", city: "", pincode: "" },
};

/** Normalise a typed WhatsApp number to digits only (what wa.me expects). */
export function waDigits(input: string): string {
  const d = (input || "").replace(/\D/g, "");
  return d || DEFAULT_SETTINGS.whatsapp;
}

export async function getSettings(): Promise<StoreSettings> {
  if (!supabaseConfigured()) return DEFAULT_SETTINGS;
  try {
    const { data } = await supabaseAdmin().from("settings").select("key, value");
    const map = Object.fromEntries((data ?? []).map((r) => [r.key, r.value])) as Record<string, Record<string, unknown>>;
    const shipping = map.shipping ?? {};
    const payments = map.payments ?? {};
    const wa = map.whatsapp ?? {};
    const pickup = map.pickup ?? {};
    return {
      whatsapp: waDigits(String(wa.number ?? DEFAULT_SETTINGS.whatsapp)),
      freeShippingAbove: Number(shipping.free_above ?? DEFAULT_SETTINGS.freeShippingAbove),
      flatRate: Number(shipping.flat_rate ?? DEFAULT_SETTINGS.flatRate),
      codEnabled: Boolean(payments.cod_enabled ?? DEFAULT_SETTINGS.codEnabled),
      autosend: Boolean(wa.autosend ?? DEFAULT_SETTINGS.autosend),
      pickup: { ...DEFAULT_SETTINGS.pickup, ...(pickup as object) },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(s: StoreSettings): Promise<void> {
  const sb = supabaseAdmin();
  const rows = [
    { key: "whatsapp", value: { number: waDigits(s.whatsapp), autosend: s.autosend } },
    { key: "shipping", value: { free_above: s.freeShippingAbove, flat_rate: s.flatRate } },
    { key: "payments", value: { cod_enabled: s.codEnabled } },
    { key: "pickup", value: s.pickup },
  ];
  const { error } = await sb.from("settings").upsert(rows, { onConflict: "key" });
  if (error) throw error;
}
