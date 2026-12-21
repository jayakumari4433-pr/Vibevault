import { NextResponse } from "next/server";
import { getVisibleBoxes } from "@/lib/boxes";

type Hit = { id: string; name: string; price: number; image: string | null; href: string };

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim().toLowerCase();
  if (!q) return NextResponse.json({ results: [] });

  // Only the live mystery boxes — match name, slug, description, tagline or item list.
  const boxes = await getVisibleBoxes();
  const results: Hit[] = boxes
    .filter((v) => {
      const hay = [`${v.name} Mystery Box`, v.name, v.slug, v.desc, v.tagline, ...(v.items ?? [])]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    })
    .slice(0, 8)
    .map((v) => ({
      id: `vibe-${v.slug}`,
      name: `${v.name} Mystery Box`,
      price: v.price,
      image: v.img ?? v.giftbox ?? null,
      href: `/vibe/${v.slug}`,
    }));

  return NextResponse.json({ results });
}
