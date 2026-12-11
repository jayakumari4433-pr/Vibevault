"use client";

import { useEffect, useState } from "react";

export function HeroMascot() {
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
      ? "/brand/bot-mascot-emerald.png"
      : theme === "amethyst"
        ? "/brand/bot-mascot-amethyst.png"
        : theme === "sapphire"
          ? "/brand/bot-mascot-sapphire.png"
          : "/brand/bot-mascot.png";

  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="glow-pulse pointer-events-none absolute inset-6 -z-10" aria-hidden />
      <span className="pointer-events-none absolute left-1 top-10 animate-float text-2xl text-gold" aria-hidden>✦</span>
      <span className="pointer-events-none absolute right-6 top-2 animate-float text-xl text-gold" style={{ animationDelay: "-2s" }} aria-hidden>✦</span>
      <span className="pointer-events-none absolute bottom-16 right-1 animate-float text-lg text-gold" style={{ animationDelay: "-3s" }} aria-hidden>✧</span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="Clue & Charm mascot"
        className="relative mx-auto w-full max-w-sm animate-float object-contain drop-shadow-2xl"
      />
    </div>
  );
}
