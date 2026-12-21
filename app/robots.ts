import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/admin/", "/api/", "/account", "/cart", "/checkout", "/order/"],
    },
    sitemap: "https://clueandcharm.com/sitemap.xml",
  };
}
