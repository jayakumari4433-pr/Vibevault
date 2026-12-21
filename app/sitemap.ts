import type { MetadataRoute } from "next";
import { getVisibleBoxes } from "@/lib/boxes";
import { listPublished } from "@/lib/blog";

const BASE = "https://clueandcharm.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["", "/category/mystery", "/blog", "/reviews", "/contact", "/about", "/policies"].map((p) => ({
    url: `${BASE}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : p === "/category/mystery" ? 0.9 : 0.7,
  }));

  let boxRoutes: MetadataRoute.Sitemap = [];
  let blogRoutes: MetadataRoute.Sitemap = [];
  try {
    boxRoutes = (await getVisibleBoxes()).map((v) => ({
      url: `${BASE}/vibe/${v.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
    blogRoutes = (await listPublished()).map((p) => ({
      url: `${BASE}/blog/${p.slug}`,
      lastModified: p.createdAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));
  } catch {
    /* ignore */
  }

  return [...staticRoutes, ...boxRoutes, ...blogRoutes];
}
