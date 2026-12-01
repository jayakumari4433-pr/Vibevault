import type { MetadataRoute } from "next";
import { readCatalog } from "@/lib/catalog";

const BASE = "https://clueandcharm.in";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/products", "/reviews", "/contact", "/about", "/policies", "/login"].map((p) => ({
    url: `${BASE}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));

  let categoryRoutes: MetadataRoute.Sitemap = [];
  let productRoutes: MetadataRoute.Sitemap = [];
  try {
    const catalog = readCatalog();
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

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
