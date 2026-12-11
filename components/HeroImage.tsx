"use client";

import { useEffect, useState } from "react";

export function HeroImage() {
  const [theme, setTheme] = useState("wine");
  useEffect(() => {
    const read = () => setTheme(document.documentElement.getAttribute("data-theme") || "wine");
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);
  const src =
    theme === "emerald"
      ? "/images/hero-emerald.jpg"
      : theme === "amethyst"
        ? "/images/hero-amethyst.jpg"
        : theme === "sapphire"
          ? "/images/hero-sapphire.jpg"
          : "/images/hero.jpg";

  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="glow-pulse pointer-events-none absolute -inset-6 -z-10" aria-hidden />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="Clue & Charm mystery jewellery"
        className="aspect-square w-full rounded-[var(--radius-soft)] border border-line object-cover shadow-[var(--shadow-lift)]"
      />
    </div>
  );
}
