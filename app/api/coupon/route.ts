import { NextResponse } from "next/server";
import { validateCoupon } from "@/lib/coupons";

export async function POST(req: Request) {
  try {
    const { code, subtotal } = await req.json().catch(() => ({ code: "", subtotal: 0 }));
    if (!code) return NextResponse.json({ ok: false, message: "Enter a code." });
    const res = await validateCoupon(String(code), Number(subtotal) || 0);
    return NextResponse.json(res);
  } catch {
    return NextResponse.json({ ok: false, message: "Could not check that code." });
  }
}
