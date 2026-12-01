import { NextResponse } from "next/server";
import { supabaseConfigured } from "@/lib/supabase/admin";
import { upsertCustomer } from "@/lib/db";

/**
 * Records a storefront account (sign-up / login) into the customers table
 * so the admin can see everyone who registered — not only people who ordered.
 * Runs server-side with the service key.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const phone = String(body?.phone ?? "").trim();
    if (!email) {
      return NextResponse.json({ ok: false, error: "missing_email" }, { status: 400 });
    }
    if (supabaseConfigured()) {
      await upsertCustomer({ name, email, phone });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[account]", err);
    return NextResponse.json({ ok: false, error: "failed" }, { status: 500 });
  }
}
