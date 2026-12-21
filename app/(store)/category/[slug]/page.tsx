import type { Metadata } from "next";
import { MysteryBoxShop } from "@/components/MysteryBoxShop";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { PageHero } from "@/components/PageHero";
import { getVisibleBoxes } from "@/lib/boxes";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop Mystery Jewellery Boxes Online",
  description:
    "Shop all Clue & Charm mystery jewellery boxes online in India — hand-packed surprise jewellery for every style, from ₹499. Free shipping over ₹249, Cash on Delivery available.",
  alternates: { canonical: "/category/mystery" },
};

const TRUST: [keyof typeof Icon, string][] = [
  ["box", "Curated Surprises"],
  ["sparkle", "Unique Themes"],
  ["heart", "Perfect for Gifting"],
  ["truck", "Pan-India Delivery"],
];

// Every category leads to the one product line: the themed mystery boxes.
export default async function CategoryPage() {
  const boxes = await getVisibleBoxes();
  return (
    <div className="overflow-hidden">
      {/* ── HERO ─────────────────────────────── */}
      <PageHero
        dark
        image="/images/hero-mystery.jpg"
        eyebrow="shop"
        title={<>All <span className="text-gradient">Mystery</span> Boxes</>}
        subtitle="A collection of themed jewellery surprises for every style, mood and story."
      />

      {/* ── TRUST STRIP ──────────────────────── */}
      <section className="border-b border-line bg-paper">
        <div className="vv-container grid grid-cols-2 gap-4 py-5 md:grid-cols-4">
          {TRUST.map(([icon, label]) => {
            const I = Icon[icon];
            return (
              <div key={label} className="flex items-center justify-center gap-2.5 text-sm font-medium text-ink">
                <I width={20} height={20} className="text-clay" /> {label}
              </div>
            );
          })}
        </div>
      </section>

      {/* ── SHOP (filters + grid) ────────────── */}
      <MysteryBoxShop boxes={boxes} />

      {/* ── NEWSLETTER ───────────────────────── */}
      <section className="vv-container pb-16">
        <div
          className="relative overflow-hidden rounded-[var(--radius-soft)] px-8 py-10 shadow-[var(--shadow-lift)] md:px-12"
          style={{ background: "linear-gradient(120deg, var(--nav-bg), color-mix(in srgb, var(--color-clay) 85%, #000))" }}
        >
          <div className="pointer-events-none absolute inset-0 opacity-50">
            <div className="absolute left-[-3rem] top-[-3rem] h-56 w-56 rounded-full blur-3xl" style={{ background: "color-mix(in srgb, var(--color-gold) 35%, transparent)" }} />
          </div>
          <div className="relative grid items-center gap-6 md:grid-cols-[1.3fr_1fr]">
            <div className="text-center md:text-left">
              <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: "#fff" }}>
                Get secret drops &amp; special offers ✨
              </h2>
              <p className="mx-auto mt-2 max-w-md text-white/70 md:mx-0">
                Be the first to know about new mystery boxes, limited editions and exclusive deals.
              </p>
            </div>
            <NewsletterSignup />
          </div>
        </div>
      </section>
    </div>
  );
}
