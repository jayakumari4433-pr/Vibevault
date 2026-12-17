import type { MetadataRoute } from "next";
import { readCatalog } from "@/lib/catalog";
import { VIBE_BOXES } from "@/components/VibeBoxes";

const BASE = "https://clueandcharm.in";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["", "/products", "/reviews", "/contact", "/about", "/policies"].map((p) => ({
    url: `${BASE}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));

  let categoryRoutes: MetadataRoute.Sitemap = [];
  let productRoutes: MetadataRoute.Sitemap = [];
  try {
    const catalog = await readCatalog();
    categoryRoutes = catalog.categories.map((c) => ({
      url: `${BASE}/category/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
    productRoutes = catalog.products
      .filter((p) => p.active)
      .map((p) => ({
        url: `${BASE}/product/${p.id}`,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      }));
  } catch {
    /* ignore */
  }

  const vibeRoutes: MetadataRoute.Sitemap = VIBE_BOXES.map((v) => ({
    url: `${BASE}/vibe/${v.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...vibeRoutes];
}
