import { NextResponse } from "next/server";
import { readCatalog } from "@/lib/catalog";

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim().toLowerCase();
  if (!q) return NextResponse.json({ results: [] });
  const results = readCatalog()
    .products.filter(
      (p) => p.active && (p.name.toLowerCase().includes(q) || (p.blurb ?? "").toLowerCase().includes(q)),
    )
    .slice(0, 8)
    .map((p) => ({ id: p.id, name: p.name, price: p.price, image: p.image ?? null }));
  return NextResponse.json({ results });
}
