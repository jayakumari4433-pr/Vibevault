"use client";

import { useEffect } from "react";

/** Sets data-vibe on <html> so the global SparkleCursor uses this theme's sparkles. */
export function VibeSparkle({ slug }: { slug: string }) {
  useEffect(() => {
    document.documentElement.setAttribute("data-vibe", slug);
    return () => document.documentElement.removeAttribute("data-vibe");
  }, [slug]);
  return null;
}
