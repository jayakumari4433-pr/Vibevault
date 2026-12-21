"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart";

type Prize = { gifts: number; code?: string; label: string };

// Index order matches the 6 wheel segments (centres at 30°, 90°, … clockwise).
const PRIZES: Prize[] = [
  { gifts: 0, code: "SPIN15", label: "15% off" },                       // 0 · 15% OFF
  { gifts: 3, code: "SPIN20", label: "the Jackpot — 20% off + 3 gifts" }, // 1 · JACKPOT
  { gifts: 0, code: "SPIN20", label: "20% off" },                       // 2 · 20% OFF
  { gifts: 0, code: "SPIN10", label: "10% off" },                       // 3 · 10% OFF
  { gifts: 2, label: "2 free gifts" },                                  // 4 · FREE GIFT
  { gifts: 0, code: "SPIN5", label: "5% off" },                         // 5 · 5% OFF
];

const SEGMENTS: { l1: string; l2: string; light: boolean }[] = [
  { l1: "15%", l2: "OFF", light: false },
  { l1: "JACKPOT", l2: "✦", light: true },
  { l1: "20%", l2: "OFF", light: false },
  { l1: "10%", l2: "OFF", light: false },
  { l1: "FREE", l2: "GIFT", light: true },
  { l1: "5%", l2: "OFF", light: false },
];

const STORE_KEY = "vibevault.spin.v1";
const restingFor = (idx: number) => 360 * 5 - (30 + idx * 60);

type Won = { idx: number; gifts: number; code?: string; label: string };

export function SpinWheel() {
  const { setLuckyGifts, applyCoupon } = useCart();
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [won, setWon] = useState<Won | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const w = JSON.parse(raw) as Won;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setWon(w);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setRotation(restingFor(w.idx));
      }
    } catch {
      /* ignore */
    }
  }, []);

  function spin() {
    if (spinning || won) return;
    setSpinning(true);
    const r = Math.random();
    const idx = r < 0.04 ? 1 : r < 0.2 ? 4 : [0, 2, 3, 5][Math.floor(Math.random() * 4)];
    const prize = PRIZES[idx];
    setRotation(restingFor(idx));
    setTimeout(() => {
      const result: Won = { idx, gifts: prize.gifts, code: prize.code, label: prize.label };
      setWon(result);
      setSpinning(false);
      setLuckyGifts(prize.gifts);
      if (prize.code) applyCoupon(prize.code).catch(() => {});
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(result));
      } catch {
        /* ignore */
      }
    }, 5200);
  }

  return (
    <section className="vv-container py-12">
      <div
        className="grid overflow-hidden rounded-[24px] border md:grid-cols-[1fr_0.85fr]"
        style={{ borderColor: "#d6b77a", background: "var(--color-paper)", boxShadow: "0 15px 45px rgba(62,20,29,0.10)" }}
      >
        {/* ── LEFT CONTENT ─────────────────── */}
        <div className="flex flex-col justify-center p-7 sm:p-10 md:px-12 md:py-10">
          {!won ? (
            <>
              <span
                className="mb-6 inline-flex w-fit items-center gap-2.5 rounded-full border px-5 py-2.5 text-xs font-bold uppercase tracking-[0.2em]"
                style={{ borderColor: "#bd8c58", color: "var(--color-clay-deep)" }}
              >
                <span style={{ color: "var(--color-gold)" }}>✦</span> Spin &amp; Win <span style={{ color: "var(--color-gold)" }}>✦</span>
              </span>
              <h2 className="font-display text-4xl font-bold leading-[1.13] sm:text-5xl" style={{ color: "#431c24" }}>
                A Little Luck.
                <br />A Little <em className="font-medium italic" style={{ color: "#8a253c" }}>Magic.</em>
                <br />A Lovely Surprise.
              </h2>
              <p className="mt-6 max-w-md leading-relaxed text-stone">
                Every mystery deserves a little extra magic. Spin our lucky wheel for a chance to
                unlock exclusive discounts and surprise free gifts on your favourite Clue &amp; Charm box.
              </p>
              <button
                onClick={spin}
                disabled={spinning}
                className="mt-8 inline-flex w-fit items-center gap-3 rounded-full border px-8 py-4 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(91,23,43,.18)] transition-all hover:-translate-y-0.5 disabled:opacity-70"
                style={{ background: "#711b35", borderColor: "#c79a50" }}
              >
                {spinning ? "Spinning…" : "Try your luck"} <span className="text-lg">→</span>
              </button>
            </>
          ) : (
            <>
              <span
                className="mb-5 inline-flex w-fit items-center gap-2.5 rounded-full border px-5 py-2.5 text-xs font-bold uppercase tracking-[0.2em]"
                style={{ borderColor: "#bd8c58", color: "var(--color-clay-deep)" }}
              >
                <span style={{ color: "var(--color-gold)" }}>✦</span> You won <span style={{ color: "var(--color-gold)" }}>✦</span>
              </span>
              <h2 className="font-display text-3xl font-bold leading-[1.15] sm:text-4xl" style={{ color: "#431c24" }}>
                You won {won.label}! 🎉
              </h2>
              {won.gifts > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {Array.from({ length: won.gifts }).map((_, i) => (
                    <span key={i} className="animate-in text-3xl" style={{ animationDelay: `${i * 90}ms` }}>🎁</span>
                  ))}
                </div>
              )}
              <p className="mt-5 max-w-md leading-relaxed text-stone">
                {won.code && (
                  <>Your code <span className="rounded-md px-2 py-0.5 font-mono font-bold" style={{ background: "var(--accent-soft)", color: "var(--color-clay-deep)" }}>{won.code}</span> is applied at checkout. </>
                )}
                {won.gifts > 0 && <>Your {won.gifts} free gift{won.gifts > 1 ? "s" : ""} come with your box. </>}
                Order now to claim it! 💝
              </p>
              <Link
                href="/category/mystery"
                className="mt-7 inline-flex w-fit items-center gap-3 rounded-full border px-8 py-4 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(91,23,43,.18)] transition-all hover:-translate-y-0.5"
                style={{ background: "#711b35", borderColor: "#c79a50" }}
              >
                Shop your box <span className="text-lg">→</span>
              </Link>
            </>
          )}
        </div>

        {/* ── RIGHT WHEEL ──────────────────── */}
        <div
          className="relative flex min-h-[300px] items-center justify-center overflow-hidden md:min-h-[340px]"
          style={{ background: "radial-gradient(ellipse at center, #76233a 0%, #4b101f 75%)" }}
        >
          <div className="relative" style={{ width: "min(260px, 62vw)", aspectRatio: "1" }}>
            {/* pointer */}
            <div
              className="absolute left-1/2 z-[5] -translate-x-1/2"
              style={{ top: -10, width: 0, height: 0, borderLeft: "14px solid transparent", borderRight: "14px solid transparent", borderTop: "28px solid #d7ad48", filter: "drop-shadow(0 3px 3px #290812)" }}
            />
            {/* wheel */}
            <div
              className="absolute inset-0 overflow-hidden rounded-full"
              style={{
                border: "8px solid #d4a64d",
                outline: "2px solid #f4d58a",
                background:
                  "conic-gradient(#741d36 0deg 60deg, #f5e7ce 60deg 120deg, #65172f 120deg 180deg, #8b2944 180deg 240deg, #f5e7ce 240deg 300deg, #581426 300deg 360deg)",
                boxShadow: "0 0 0 5px rgba(222,174,82,.25), 0 15px 40px rgba(0,0,0,.4)",
                transform: `rotate(${rotation}deg)`,
                transition: spinning ? "transform 5s cubic-bezier(.15,.7,.15,1)" : "none",
              }}
            >
              {SEGMENTS.map((s, i) => (
                <span
                  key={i}
                  className="absolute left-1/2 top-1/2 w-[80px] text-center text-[11px] font-bold leading-[1.3]"
                  style={{
                    marginLeft: -40,
                    marginTop: -12,
                    color: s.light ? "#57172a" : "#fff5e7",
                    transform: `rotate(${30 + i * 60}deg) translateY(-82px)`,
                  }}
                >
                  {s.l1}<br />{s.l2}
                </span>
              ))}
            </div>
            {/* center hub — click to spin */}
            <button
              type="button"
              onClick={spin}
              disabled={spinning || !!won}
              aria-label={won ? "You already spun the wheel" : "Spin the wheel"}
              className="absolute left-1/2 top-1/2 z-[6] flex h-[66px] w-[66px] -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full p-1 transition-transform hover:scale-105 disabled:hover:scale-100"
              style={{ background: "linear-gradient(145deg, #f8dfa0, #bd8b32)", border: "4px solid #f7d98c", boxShadow: "0 4px 16px rgba(0,0,0,.4)", cursor: won || spinning ? "default" : "pointer" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-emblem.png" alt="Clue & Charm" className="h-full w-full rounded-full object-cover" />
              {!won && !spinning && (
                <span className="pointer-events-none absolute inset-[-5px] animate-ping rounded-full ring-2 ring-[#f7d98c] opacity-60" />
              )}
            </button>
          </div>

          {/* tap-to-spin cue / tagline */}
          {!won && !spinning ? (
            <p className="absolute bottom-5 left-1/2 -translate-x-1/2 animate-pulse text-center text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: "#f0d59a" }}>
              ✦ Tap the center to spin ✦
            </p>
          ) : (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 text-[10px] tracking-[0.2em]" style={{ color: "#e6c58b" }}>
              A LITTLE MYSTERY. A LITTLE MAGIC.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
