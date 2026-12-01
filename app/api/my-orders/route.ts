import { NextResponse } from "next/server";
import { supabaseConfigured } from "@/lib/supabase/admin";
import { getOrdersByEmail } from "@/lib/db";

/**
 * Returns the orders for a given email (the logged-in customer), with the
 * detail a dashboard needs: items, amounts, delivery info and status.
 * Demo-level: keyed by email only. Gate behind real auth for production.
 */
export async function POST(req: Request) {
  try {
    const { email } = await req.json().catch(() => ({ email: "" }));
    if (!email || !supabaseConfigured()) {
      return NextResponse.json({ orders: [] });
    }
    const orders = await getOrdersByEmail(String(email).trim().toLowerCase());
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
        items: o.order_items.map((i) => ({ name: i.name, price: i.price, qty: i.qty })),
      })),
    });
  } catch (err) {
    console.error("[my-orders]", err);
    return NextResponse.json({ orders: [] });
  }
}
