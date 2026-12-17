import { NextResponse } from "next/server";
import { readCatalog } from "@/lib/catalog";
import { VIBE_BOXES } from "@/components/VibeBoxes";

type Hit = { id: string; name: string; price: number; image: string | null; href: string };

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim().toLowerCase();
  if (!q) return NextResponse.json({ results: [] });

  // Themed vibe boxes — match name, slug, description, tagline or item list.
  const vibeHits: Hit[] = VIBE_BOXES.filter((v) => {
    const hay = [
      `${v.name} Mystery Box`,
      v.name,
      v.slug,
      v.desc,
      v.tagline,
      ...(v.items ?? []),
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  }).map((v) => ({
    id: `vibe-${v.slug}`,
    name: `${v.name} Mystery Box`,
    price: v.price,
    image: v.img ?? v.giftbox ?? null,
    href: `/vibe/${v.slug}`,
  }));

  // Catalog products.
  const productHits: Hit[] = (await readCatalog())
    .products.filter(
      (p) => p.active && (p.name.toLowerCase().includes(q) || (p.blurb ?? "").toLowerCase().includes(q)),
    )
    .map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      image: p.image ?? null,
      href: `/product/${p.id}`,
    }));

  const results = [...vibeHits, ...productHits].slice(0, 8);
  return NextResponse.json({ results });
}
