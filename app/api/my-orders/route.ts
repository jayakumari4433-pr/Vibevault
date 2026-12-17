import { NextResponse } from "next/server";
import { supabaseConfigured } from "@/lib/supabase/admin";
import { getOrdersByEmail } from "@/lib/db";
import { buildProductRefMap, resolveProduct } from "@/lib/product-link";

/**
 * Returns the orders for a given email (the logged-in customer), with the
 * detail a dashboard needs: items, amounts, delivery info and status.
 * Each item carries an `href` back to its product page so the buyer can
 * reopen or review it. Demo-level: keyed by email only — gate behind real auth.
 */
export async function POST(req: Request) {
  try {
    const { email } = await req.json().catch(() => ({ email: "" }));
    if (!email || !supabaseConfigured()) {
      return NextResponse.json({ orders: [] });
    }
    const orders = await getOrdersByEmail(String(email).trim().toLowerCase());
    const refs = await buildProductRefMap();
    return NextResponse.json({
      orders: orders.map((o) => ({
        id: o.id,
        status: o.status,
        amount: o.amount,
        shipping: o.shipping,
        payment: o.payment,
        placed_at: o.placed_at,
        address: o.address,
        city: o.city,
        pincode: o.pincode,
        note: o.note,
        items: o.order_items.map((i) => {
          const ref = resolveProduct(i.name, refs);
          return { name: i.name, price: i.price, qty: i.qty, href: ref.href, image: ref.image };
        }),
      })),
    });
  } catch (err) {
    console.error("[my-orders]", err);
    return NextResponse.json({ orders: [] });
  }
}
