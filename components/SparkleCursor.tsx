"use client";

import { useEffect, useRef } from "react";

type Kind = "spark" | "bubble" | "ember" | "star" | "heart";
type Palette = { kind: Kind; colors: string[] };

// Default for every NON-theme page: subtle gold/white stars.
const DEFAULT: Palette = { kind: "star", colors: ["#e3b24a", "#f0cf78", "#ffffff"] };

/** Per-theme particle look — set via data-vibe on <html> by each theme page. */
const SPARKLE_THEMES: Record<string, Palette> = {
  beach: { kind: "bubble", colors: ["#1fb6c9", "#7fd6e0", "#eadfb0"] },
  mermaid: { kind: "bubble", colors: ["#54c7c0", "#2a9fb5", "#bff4ff"] },
  fairycore: { kind: "spark", colors: ["#c79ad0", "#9fd49c", "#f3d57a"] },
  coquette: { kind: "heart", colors: ["#e886a0", "#f4a9bd", "#ffd7e2"] },
  celestial: { kind: "star", colors: ["#cbb4ff", "#f0cf78", "#ffffff"] },
  "dark-romance": { kind: "ember", colors: ["#c0392b", "#8b1414", "#e2604f"] },
  boho: { kind: "spark", colors: ["#c9a24a", "#6a7a5c", "#b5651d"] },
  cottagecore: { kind: "spark", colors: ["#c96a93", "#7fa368", "#f3d57a"] },
  royalcore: { kind: "star", colors: ["#f0cf78", "#4a6fd0", "#ffffff"] },
  "festive-gold": { kind: "spark", colors: ["#f0cf78", "#d4a017", "#e2604f"] },
  "mystic-nature": { kind: "spark", colors: ["#5c8a3a", "#a9cf7a", "#d4b94a"] },
};

const STAR_CLIP = "polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%)";

export function SparkleCursor() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const layer = layerRef.current;
    if (!layer) return;
    const host = layer;

    // `themed` = we're on a /vibe theme page (data-vibe is set). Theme pages keep
    // their original lively sparkle; non-theme pages get the calmer star look.
    let palette: Palette = SPARKLE_THEMES[document.documentElement.dataset.vibe ?? ""] ?? DEFAULT;
    let themed = !!document.documentElement.dataset.vibe;
    const readVibe = () => {
      themed = !!document.documentElement.dataset.vibe;
      palette = SPARKLE_THEMES[document.documentElement.dataset.vibe ?? ""] ?? DEFAULT;
    };
    const obs = new MutationObserver(readVibe);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-vibe"] });

    let count = 0;
    let lastMove = 0;
    let lastScroll = 0;
    let lastX = window.innerWidth / 2;
    let lastY = window.innerHeight / 2;

    function spawn(x: number, y: number, spread: number) {
      if (count > (themed ? 200 : 60)) return;
      const { kind, colors } = palette;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const el = document.createElement("span");
      const base =
        `position:fixed;left:${x}px;top:${y}px;pointer-events:none;z-index:9999;` +
        `will-change:transform,opacity;transform:translate(-50%,-50%);`;

      let size: number;
      if (kind === "bubble") {
        size = 6 + Math.random() * 14;
        el.style.cssText =
          base +
          `width:${size}px;height:${size}px;border-radius:50%;border:1px solid rgba(255,255,255,0.65);` +
          `background:radial-gradient(circle at 32% 28%, rgba(255,255,255,0.85), ${color}40 55%, transparent 75%);` +
          `box-shadow:0 0 6px ${color}66;`;
      } else if (kind === "star") {
        size = 7 + Math.random() * 10;
        el.style.cssText = base + `width:${size}px;height:${size}px;background:${color};clip-path:${STAR_CLIP};box-shadow:0 0 ${themed ? 8 : 5}px ${color}${themed ? "" : "99"};`;
      } else if (kind === "heart") {
        size = 9 + Math.random() * 10;
        el.textContent = "♥";
        el.style.cssText = base + `font-size:${size}px;line-height:1;color:${color};text-shadow:0 0 6px ${color};`;
      } else {
        // spark + ember: soft glowing dot
        size = kind === "ember" ? 4 + Math.random() * 7 : 4 + Math.random() * 8;
        el.style.cssText =
          base +
          `width:${size}px;height:${size}px;border-radius:50%;` +
          `background:radial-gradient(circle, ${color}, ${color}00 70%);box-shadow:0 0 ${themed ? size + 2 : size}px ${color}${themed ? "" : "aa"};`;
      }

      host.appendChild(el);
      count++;

      const rises = kind === "bubble" || kind === "ember";
      let frames: Keyframe[];
      let duration: number;
      if (rises) {
        const dx = (Math.random() - 0.5) * 26;
        const dy = -(26 + Math.random() * (spread + 34));
        duration = 2600 + Math.random() * 1200;
        frames = [
          { transform: "translate(-50%,-50%) translate(0,0) scale(.3)", opacity: 0 },
          { opacity: themed ? 0.95 : 0.5, offset: 0.2 },
          { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(1)`, opacity: 0 },
        ];
      } else {
        const dx = (Math.random() - 0.5) * (spread + 10);
        const dy = (Math.random() - 0.5) * (spread + 10) - 8;
        const rot = (Math.random() - 0.5) * 120;
        duration = 1700 + Math.random() * 900;
        frames = [
          { transform: "translate(-50%,-50%) translate(0,0) scale(.2) rotate(0deg)", opacity: 0 },
          { transform: `translate(-50%,-50%) translate(${dx * 0.4}px,${dy * 0.4}px) scale(1) rotate(${rot / 2}deg)`, opacity: themed ? 1 : 0.5, offset: 0.3 },
          { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(.3) rotate(${rot}deg)`, opacity: 0 },
        ];
      }

      const anim = el.animate(frames, { duration, easing: "cubic-bezier(.2,.6,.3,1)" });
      anim.onfinish = () => {
        el.remove();
        count--;
      };
    }

    function onMove(e: PointerEvent) {
      lastX = e.clientX;
      lastY = e.clientY;
      const now = performance.now();
      if (now - lastMove < (themed ? 40 : 110)) return;
      lastMove = now;
      spawn(e.clientX, e.clientY, themed ? 16 : 12);
    }
    function onDown(e: PointerEvent) {
      const n = themed ? 14 : 6;
      for (let i = 0; i < n; i++) spawn(e.clientX, e.clientY, themed ? 80 : 44);
    }
    function onScroll() {
      const now = performance.now();
      if (now - lastScroll < (themed ? 80 : 180)) return;
      lastScroll = now;
      spawn(lastX + (Math.random() - 0.5) * 60, lastY + (Math.random() - 0.5) * 60, themed ? 24 : 18);
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      obs.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return <div ref={layerRef} aria-hidden className="pointer-events-none fixed inset-0 z-[9999]" />;
}
