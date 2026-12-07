import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { Coupon } from "./coupons-types";

const FILE = path.join(process.cwd(), "data", "coupons.json");

const SEED: Coupon[] = [
  { code: "FIRST10", description: "10% off your first order", type: "percent", value: 10, minOrder: 0, active: true, uses: 0 },
  { code: "TREAT50", description: "₹50 off orders above ₹249", type: "flat", value: 50, minOrder: 249, active: true, uses: 0 },
  { code: "DIWALI25", description: "25% off festival sale", type: "percent", value: 25, minOrder: 0, active: false, uses: 0 },
];

function ensure(): void {
  try {
    const dir = path.dirname(FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, JSON.stringify(SEED, null, 2));
  } catch {
    /* read-only fs */
  }
}

export function listCoupons(): Coupon[] {
  ensure();
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8")) as Coupon[];
  } catch {
    return SEED;
  }
}

function write(c: Coupon[]): void {
  fs.writeFileSync(FILE, JSON.stringify(c, null, 2));
}

function norm(code: string): string {
  return code.trim().toUpperCase().replace(/\s+/g, "");
}

export function addCoupon(input: Omit<Coupon, "uses">): void {
  const c = listCoupons();
  const code = norm(input.code);
  if (!code || c.some((x) => x.code === code)) return;
  c.push({ ...input, code, uses: 0 });
  write(c);
}
export function updateCoupon(code: string, patch: Partial<Coupon>): void {
  const c = listCoupons();
  const x = c.find((v) => v.code === norm(code));
  if (x) {
    Object.assign(x, patch);
    write(c);
  }
}
export function deleteCoupon(code: string): void {
  write(listCoupons().filter((v) => v.code !== norm(code)));
}
export function incrementUse(code: string): void {
  const c = listCoupons();
  const x = c.find((v) => v.code === norm(code));
  if (x) {
    x.uses += 1;
    write(c);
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

export function validateCoupon(code: string, subtotal: number): CouponResult {
  const c = listCoupons().find((v) => v.code === norm(code));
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
