"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { Icon } from "./icons";

/** Weighted lucky draw, 3–8 gifts. Higher counts are rarer (8 = jackpot). */
function draw(): number {
  const r = Math.random();
  if (r < 0.05) return 8;
  if (r < 0.15) return 7;
  if (r < 0.3) return 6;
  if (r < 0.5) return 5;
  if (r < 0.75) return 4;
  return 3;
}

export function LuckyGift() {
  const { luckyGifts, setLuckyGifts } = useCart();
  const [opening, setOpening] = useState(false);
  const gifts = luckyGifts > 0 ? luckyGifts : null;
  const jackpot = gifts === 8;

  // theme-matched mascot
  const [theme, setTheme] = useState("wine");
  useEffect(() => {
    const read = () => setTheme(document.documentElement.getAttribute("data-theme") || "wine");
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);
  const mascotSrc =
    theme === "emerald"
      ? "/brand/bot-mascot-emerald.png"
      : theme === "amethyst"
        ? "/brand/bot-mascot-amethyst.png"
        : theme === "sapphire"
          ? "/brand/bot-mascot-sapphire.png"
          : "/brand/bot-mascot.png";

  function open() {
    if (gifts !== null || opening) return;
    setOpening(true);
    setTimeout(() => {
      setLuckyGifts(draw());
      setOpening(false);
    }, 650);
  }

  return (
    <section className="vv-container py-16">
      <div
        className="relative overflow-hidden rounded-[var(--radius-soft)] shadow-[var(--shadow-lift)] ring-1 ring-[color-mix(in_srgb,var(--color-gold)_35%,transparent)]"
        style={{ background: "linear-gradient(120deg, var(--nav-bg), color-mix(in srgb, var(--color-clay) 85%, #000))" }}
      >
        {/* glows */}
        <div className="pointer-events-none absolute inset-0 opacity-50">
          <div className="absolute left-[-3rem] top-[-3rem] h-56 w-56 rounded-full blur-3xl" style={{ background: "color-mix(in srgb, var(--color-gold) 40%, transparent)" }} />
          <div className="absolute right-[6rem] bottom-[-4rem] h-56 w-56 rounded-full blur-3xl" style={{ background: "color-mix(in srgb, var(--color-clay) 70%, transparent)" }} />
        </div>

        <div className="relative grid items-center gap-6 md:grid-cols-[1.3fr_1fr]">
          {/* content */}
          <div className="p-8 text-center md:p-12 md:text-left">
            <div className="flex items-center justify-center gap-3 md:justify-start">
              <span className="h-px w-10" style={{ background: "var(--color-gold)" }} />
              <span className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: "var(--color-gold)" }}>
                feeling lucky?
              </span>
            </div>

            {gifts === null ? (
              <>
                <h2 className="mt-4 text-3xl font-bold sm:text-4xl" style={{ color: "#fff" }}>
                  How lucky are you today?
                </h2>
                <p className="mx-auto mt-3 max-w-md text-white/65 md:mx-0">
                  Open the box — lucky charmers unlock up to{" "}
                  <span className="font-semibold" style={{ color: "var(--color-gold)" }}>8 surprise gifts</span>{" "}
                  with their first order.
                </p>
                <button
                  onClick={open}
                  disabled={opening}
                  className="mt-7 inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-ink shadow-md transition-transform hover:-translate-y-0.5 disabled:opacity-70"
                  style={{ background: "linear-gradient(100deg, var(--color-gold), color-mix(in srgb, var(--color-gold) 70%, #fff))" }}
                >
                  {opening ? "Opening…" : "Open the lucky box"} ✨
                </button>
              </>
            ) : (
              <>
                <h2 className="mt-4 text-3xl font-bold sm:text-4xl" style={{ color: "#fff" }}>
                  {jackpot ? "JACKPOT! 🎉" : "You're in luck!"}
                </h2>
                <div className="mt-4 flex flex-wrap justify-center gap-1.5 md:justify-start">
                  {Array.from({ length: gifts }).map((_, i) => (
                    <span key={i} className="animate-in text-3xl" style={{ animationDelay: `${i * 80}ms` }}>🎁</span>
                  ))}
                </div>
                <p className="mt-4 text-xl font-bold" style={{ color: "var(--color-gold)" }}>
                  {jackpot ? "8 surprise gifts — one of the lucky few!" : `${gifts} surprise gifts unlocked!`}
                </p>
                <p className="mx-auto mt-1 max-w-md text-white/65 md:mx-0">
                  Order a box to claim your {jackpot ? "8" : gifts} gifts. 💝
                </p>
                <Link href="/products" className="btn btn-ghost mt-6 h-11 px-6">
                  Claim with your box <Icon.arrow width={18} height={18} />
                </Link>
              </>
            )}
          </div>

          {/* mascot */}
          <div className="relative hidden items-end justify-center md:flex">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={mascotSrc}
              alt=""
              aria-hidden
              className="h-64 w-auto object-contain drop-shadow-2xl lg:h-72"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
