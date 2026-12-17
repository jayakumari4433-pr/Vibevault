import { readCatalog } from "./catalog";
import { VIBE_BOXES } from "@/components/VibeBoxes";
import { MYSTERY_BOX, PRICE_OPTIONS, JEWELLERY_BOXES } from "./box";

export interface ProductRef {
  href: string | null;
  image: string | null;
}

const EMPTY: ProductRef = { href: null, image: null };
const BOX_REF: ProductRef = { href: "/", image: MYSTERY_BOX.image };

/**
 * Build a name → { href, image } map so an ordered item (which only stores a
 * name) can be linked back to its product page and shown with its photo.
 * Covers catalog products (/product/[id]) and themed vibe boxes (/vibe/[slug]).
 */
export async function buildProductRefMap(): Promise<Map<string, ProductRef>> {
  const map = new Map<string, ProductRef>();
  try {
    for (const p of (await readCatalog()).products) {
      map.set(p.name.trim().toLowerCase(), { href: `/product/${p.id}`, image: p.image ?? null });
    }
  } catch {
    /* catalog unavailable — vibe links still resolve */
  }
  for (const v of VIBE_BOXES) {
    map.set(`${v.name} Mystery Box`.trim().toLowerCase(), {
      href: `/vibe/${v.slug}`,
      image: v.img ?? v.giftbox ?? null,
    });
  }
  // The main Mystery Box price tiers — "Mystery Box · Premium" etc. share one hero.
  for (const o of PRICE_OPTIONS) {
    map.set(`${MYSTERY_BOX.name} · ${o.label}`.trim().toLowerCase(), BOX_REF);
  }
  // Homepage jewellery boxes.
  for (const j of JEWELLERY_BOXES) {
    map.set(j.name.trim().toLowerCase(), { href: "/products", image: j.image });
  }
  return map;
}

/** Resolve a single item name against a prebuilt map (from buildProductRefMap). */
export function resolveProduct(
  name: string | null | undefined,
  map: Map<string, ProductRef>,
): ProductRef {
  if (!name) return EMPTY;
  const key = name.trim().toLowerCase();
  const hit = map.get(key);
  if (hit) return hit;
  // Custom "name your own price" boxes also come through as "Mystery Box · …".
  if (key.startsWith("mystery box")) return BOX_REF;
  return EMPTY;
}
