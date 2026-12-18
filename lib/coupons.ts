import "server-only";
import fs from "node:fs";
import path from "node:path";
import { supabaseAdmin, supabaseConfigured } from "./supabase/admin";
import type { Coupon } from "./coupons-types";

const FILE = path.join(process.cwd(), "data", "coupons.json");
const SETTINGS_KEY = "coupons";

const SEED: Coupon[] = [
  { code: "FIRST10", description: "10% off your first order", type: "percent", value: 10, minOrder: 0, active: true, uses: 0 },
  { code: "TREAT50", description: "₹50 off orders above ₹249", type: "flat", value: 50, minOrder: 249, active: true, uses: 0 },
  { code: "DIWALI25", description: "25% off festival sale", type: "percent", value: 25, minOrder: 0, active: false, uses: 0 },
  // Spin-the-wheel reward codes (auto-applied when won)
  { code: "SPIN5", description: "5% off — spin win", type: "percent", value: 5, minOrder: 0, active: true, uses: 0 },
  { code: "SPIN10", description: "10% off — spin win", type: "percent", value: 10, minOrder: 0, active: true, uses: 0 },
  { code: "SPIN15", description: "15% off — spin win", type: "percent", value: 15, minOrder: 0, active: true, uses: 0 },
  { code: "SPIN20", description: "20% off — spin win", type: "percent", value: 20, minOrder: 0, active: true, uses: 0 },
];

/* Coupons live as a JSON array in the Supabase `settings` table (key =
 * "coupons") so admin edits persist on serverless; falls back to a local
 * file for offline dev. */

async function readStore(): Promise<Coupon[] | null> {
  if (supabaseConfigured()) {
    try {
      const { data } = await supabaseAdmin()
        .from("settings")
        .select("value")
        .eq("key", SETTINGS_KEY)
        .maybeSingle();
      return (data?.value as Coupon[]) ?? null;
    } catch {
      return null;
    }
  }
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8")) as Coupon[];
  } catch {
    return null;
  }
}

async function writeStore(c: Coupon[]): Promise<void> {
  if (supabaseConfigured()) {
    const { error } = await supabaseAdmin()
      .from("settings")
      .upsert({ key: SETTINGS_KEY, value: c }, { onConflict: "key" });
    if (error) throw error;
    return;
  }
  try {
    const dir = path.dirname(FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(c, null, 2));
  } catch {
    /* read-only fs */
  }
}

export async function listCoupons(): Promise<Coupon[]> {
  const stored = await readStore();
  if (stored) return stored;
  await writeStore(SEED).catch(() => {});
  return SEED;
}

function norm(code: string): string {
  return code.trim().toUpperCase().replace(/\s+/g, "");
}

export async function addCoupon(input: Omit<Coupon, "uses">): Promise<void> {
  const c = await listCoupons();
  const code = norm(input.code);
  if (!code || c.some((x) => x.code === code)) return;
  c.push({ ...input, code, uses: 0 });
  await writeStore(c);
}
export async function updateCoupon(code: string, patch: Partial<Coupon>): Promise<void> {
  const c = await listCoupons();
  const x = c.find((v) => v.code === norm(code));
  if (x) {
    Object.assign(x, patch);
    await writeStore(c);
  }
}
export async function deleteCoupon(code: string): Promise<void> {
  const c = await listCoupons();
  await writeStore(c.filter((v) => v.code !== norm(code)));
}
export async function incrementUse(code: string): Promise<void> {
  const c = await listCoupons();
  const x = c.find((v) => v.code === norm(code));
  if (x) {
    x.uses += 1;
    await writeStore(c);
  }
}

export interface CouponResult {
  ok: boolean;
  code?: string;
  discount?: number;
  label?: string;
  message?: string;
  // echoed so the client can recompute the discount live as the cart changes
  type?: "percent" | "flat";
  value?: number;
  minOrder?: number;
}

export async function validateCoupon(code: string, subtotal: number): Promise<CouponResult> {
  const list = await listCoupons();
  const c = list.find((v) => v.code === norm(code));
  if (!c) return { ok: false, message: "That code isn't valid." };
  if (!c.active) return { ok: false, message: "This code is no longer active." };
  if (subtotal < c.minOrder) {
    return { ok: false, message: `Spend ₹${c.minOrder} to use this code.` };
  }
  let discount = c.type === "percent" ? Math.round((subtotal * c.value) / 100) : c.value;
  discount = Math.min(discount, subtotal);
  const label = c.type === "percent" ? `${c.value}% off` : `₹${c.value} off`;
  return { ok: true, code: c.code, discount, label, type: c.type, value: c.value, minOrder: c.minOrder };
}
