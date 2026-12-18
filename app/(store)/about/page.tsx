import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About & Our Story",
  description:
    "Clue & Charm is a mystery jewellery brand that turns shopping into an experience — thoughtful, exciting and full of beautiful surprises.",
};

const PROMISE: [keyof typeof Icon, string][] = [
  ["box", "Curated Surprises"],
  ["heart", "Aesthetic Collections"],
  ["shield", "Quality You Can Trust"],
];

const WHY: [keyof typeof Icon, string][] = [
  ["sparkle", "To make everyday moments feel special"],
  ["star", "To bring unique styles closer to you"],
  ["heart", "To create an unboxing experience you'll always look forward to"],
];

const JOURNEY: [keyof typeof Icon, string, string][] = [
  ["sparkle", "The Idea", "A love for jewellery and little surprises."],
  ["box", "The First Box", "Our very first mystery collection, hand-made with care."],
  ["users", "Growing Together", "A community that shares our love for unique jewellery."],
  ["star", "What's Next", "More themes, more surprises and many more charms to come!"],
];

export default function AboutPage() {
  return (
    <div className="overflow-hidden">
      {/* ── HERO (shared banner) ─────────────── */}
      <PageHero
        dark={false}
        image="/images/hero.jpg"
        eyebrow="about clue & charm"
        title={<>A little mystery,<br />a lot of <span className="text-gradient">charm</span>.</>}
        subtitle="Clue & Charm is a mystery jewellery brand that turns shopping into an experience — thoughtful, exciting, and full of beautiful surprises."
        cta={{ href: "/category/mystery", label: "Explore our mystery boxes" }}
      />

      {/* ── OUR STORY ────────────────────────── */}
      <section className="vv-container py-16 sm:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-[var(--radius-soft)] border border-line shadow-[var(--shadow-soft)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/vibe/dark-romance.jpg" alt="Thoughtfully curated jewellery" className="aspect-[4/3] w-full object-cover" />
          </div>
          <div>
            <span className="eyebrow block">our story</span>
            <h2 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">How Clue &amp; Charm began</h2>
            <div className="mt-4 h-px w-20 bg-gradient-to-r from-gold to-transparent" />
            <p className="mt-5 leading-relaxed text-stone">
              It started with a simple feeling — the joy of unboxing something unexpected.
            </p>
            <p className="mt-3 leading-relaxed text-stone">
              As jewellery lovers, we always loved how a single piece can change your mood,
              complete your look, or make an ordinary day feel a little more special.
              That&apos;s how Clue &amp; Charm was born — to create mystery boxes filled with
              thoughtfully curated jewellery, each inspired by a unique aesthetic and story.
            </p>
          </div>
        </div>
      </section>

      {/* ── OUR PROMISE ──────────────────────── */}
      <section className="vv-container pb-4">
        <div className="card tint grid gap-8 p-8 md:grid-cols-[1fr_1.3fr] md:items-center md:p-12">
          <div>
            <span className="eyebrow block">our promise</span>
            <h2 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">More than jewellery</h2>
            <p className="mt-4 leading-relaxed text-stone">
              We&apos;re not just selling accessories — we&apos;re creating little moments of
              excitement, self-expression and charm.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {PROMISE.map(([icon, label]) => {
              const I = Icon[icon];
              return (
                <div key={label} className="flex flex-col items-center gap-3 text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-paper text-clay shadow-sm ring-1 ring-gold/30">
                    <I width={24} height={24} />
                  </span>
                  <span className="font-semibold text-ink">{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── FOUNDER'S NOTE ───────────────────── */}
      <section className="vv-container py-16 sm:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-[var(--radius-soft)] border border-line shadow-[var(--shadow-soft)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/vibe/dark-romance-giftbox.jpg" alt="A note from the founder" className="aspect-[4/3] w-full object-cover" />
          </div>
          <div>
            <span className="eyebrow block">the founder&apos;s note</span>
            <blockquote className="mt-4 font-display text-2xl font-medium italic leading-relaxed text-ink sm:text-[1.7rem]">
              <span className="align-[-0.3em] text-4xl text-gradient">&ldquo;</span>
              I wanted to build a brand that feels personal, magical and real — a place
              where you can treat yourself to something beautiful,{" "}
              <span className="font-bold not-italic">without knowing exactly what it will be, and still love it.</span>&rdquo;
            </blockquote>
            <div className="mt-6">
              <div className="font-display text-3xl italic text-clay">Priya</div>
              <div className="mt-1 text-sm text-stone">Founder, Clue &amp; Charm</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── WHY WE DO THIS ───────────────────── */}
      <section className="relative border-y border-line" style={{ background: "linear-gradient(180deg, color-mix(in srgb, var(--color-clay) 7%, transparent), transparent)" }}>
        <div className="vv-container py-16 text-center">
          <span className="eyebrow">why we do this</span>
          <h2 className="mx-auto mt-2 max-w-2xl text-3xl font-bold text-ink sm:text-4xl">
            Because jewellery is more than an accessory
          </h2>
          <div className="mt-12 grid gap-10 sm:grid-cols-3">
            {WHY.map(([icon, text]) => {
              const I = Icon[icon];
              return (
                <div key={text} className="flex flex-col items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-[var(--accent-soft)] text-clay">
                    <I width={22} height={22} />
                  </span>
                  <p className="max-w-[16rem] leading-relaxed text-stone">{text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── OUR JOURNEY ──────────────────────── */}
      <section className="vv-container py-16 sm:py-20">
        <div className="text-center">
          <span className="eyebrow">our journey</span>
        </div>
        <div className="relative mt-12 grid gap-10 sm:grid-cols-4">
          {/* connector line (desktop) */}
          <div className="pointer-events-none absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-transparent via-line to-transparent sm:block" />
          {JOURNEY.map(([icon, title, desc], i) => {
            const I = Icon[icon];
            return (
              <div key={title} className="relative flex flex-col items-center text-center">
                <span className="relative z-10 grid h-14 w-14 place-items-center rounded-full border border-gold/40 bg-paper text-clay shadow-sm">
                  <I width={22} height={22} />
                </span>
                <span className="mt-1 text-xs font-bold text-gold">0{i + 1}</span>
                <h3 className="mt-2 font-display text-lg font-bold text-ink">{title}</h3>
                <p className="mt-1 max-w-[14rem] text-sm leading-relaxed text-stone">{desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── BE PART OF OUR STORY ─────────────── */}
      <section className="relative overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/vibe/dr-pendant.jpg" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, color-mix(in srgb, var(--nav-bg) 55%, transparent), color-mix(in srgb, var(--nav-bg) 94%, transparent))" }} />
        <div className="vv-container relative grid py-20 md:grid-cols-2 md:py-24">
          <div />
          <div className="text-center md:text-left">
            <h2 className="text-3xl font-bold sm:text-4xl" style={{ color: "#fff" }}>Be part of our story</h2>
            <p className="mx-auto mt-3 max-w-md text-white/80 md:mx-0">
              Explore our mystery boxes and discover jewellery that feels made just for you.
            </p>
            <Link
              href="/category/mystery"
              className="btn mt-6 h-12 px-7 text-base font-semibold shadow-[var(--shadow-soft)]"
              style={{ background: "#fff", color: "var(--color-clay-deep)" }}
            >
              Shop the mystery boxes <Icon.arrow width={18} height={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
