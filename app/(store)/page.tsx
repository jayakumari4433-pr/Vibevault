import Link from "next/link";
import { trustPoints } from "@/lib/content";
import { MYSTERY_BOX } from "@/lib/box";
import { readCatalog } from "@/lib/catalog";
import { inr } from "@/lib/format";
import { BuyBox } from "@/components/BuyBox";
import { CatalogGrid } from "@/components/CatalogGrid";
import { UserReviewCard } from "@/components/UserReviewCard";
import { listApprovedReviews } from "@/lib/reviews-store";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { Reveal } from "@/components/motion/Reveal";
import { LuckyGift } from "@/components/LuckyGift";
import { HeroMascot } from "@/components/HeroMascot";
import { HeroImage } from "@/components/HeroImage";
import { VibeBoxes } from "@/components/VibeBoxes";
import { Icon } from "@/components/icons";

const CATEGORY_TILES = [
  { name: "Mystery Boxes", sub: "Shop surprise boxes", href: "/category/mystery", img: "/images/jewellery.jpg" },
  { name: "Necklaces", sub: "Explore collection", href: "/products", img: "/images/pendant.jpg" },
  { name: "Rings", sub: "Find your style", href: "/products", img: "/images/ring.jpg" },
  { name: "Earrings", sub: "View collection", href: "/products", img: "/images/jewellery-extra.jpg" },
];

export const dynamic = "force-dynamic";

const GALLERY = [
  { img: "/images/jewellery.jpg", cap: "the everyday edit ✨" },
  { img: "/images/ring.jpg", cap: "it's giving main character" },
  { img: "/images/pendant.jpg", cap: "close to the heart 🤍" },
  { img: "/images/jewellery-extra.jpg", cap: "statement season" },
  { img: "/images/customize.jpg", cap: "wrapped with love 🎀" },
];

export default async function HomePage() {
  const catalog = await readCatalog();
  const bestSellers = catalog.products.filter((p) => p.active).slice(0, 6);
  const userReviews = (await listApprovedReviews()).slice(0, 6);

  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-[-6rem] top-[-8rem] h-[28rem] w-[28rem] rounded-full bg-[var(--accent-soft)] blur-[120px]" />
          <div className="absolute right-[-6rem] bottom-[-6rem] h-80 w-80 rounded-full bg-gold/10 blur-[110px]" />
        </div>

        <div className="vv-container grid items-center gap-10 py-12 md:grid-cols-2 md:py-16">
          <div className="animate-in">
            <span className="chip chip-accent">
              <Icon.sparkle width={14} height={14} /> A new kind of jewellery experience
            </span>
            <h1 className="mt-5 text-5xl font-bold leading-[1.03] text-ink sm:text-6xl">
              Follow the clue.
              <span className="block">
                Find the <span className="italic text-gradient">charm.</span>
              </span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-stone">
              A hand-packed surprise, tailored to your taste. Pick your box — from{" "}
              <span className="font-semibold text-ink">{inr(149)}</span> — and discover something magical inside.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/products" className="btn btn-accent h-12 px-7 text-base">
                Shop now <Icon.arrow width={18} height={18} />
              </Link>
              <Link href="/#mystery-box" className="btn btn-ghost h-12 px-7 text-base">
                The Mystery Box
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-stone">
              <span className="inline-flex items-center gap-1.5">
                <Icon.star width={16} height={16} className="text-gold" /> 4.9/5 Rated
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Icon.heart width={15} height={15} className="text-clay" /> 50K+ Happy Unboxers
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Icon.sparkle width={15} height={15} className="text-clay" /> New Drops Weekly
              </span>
            </div>
          </div>

          {/* hero image (theme-matched, whole image shown) */}
          <div className="animate-in">
            <HeroImage />
          </div>
        </div>
      </section>

      {/* ---------------- TRUST STRIP ---------------- */}
      <section className="border-y border-line surface-cream">
        <div className="vv-container grid grid-cols-2 gap-4 py-6 md:grid-cols-4">
          {trustPoints.map((t) => {
            const I = Icon[t.icon as keyof typeof Icon];
            return (
              <div key={t.title} className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-paper text-clay">
                  <I width={20} height={20} />
                </span>
                <div>
                  <div className="text-sm font-semibold text-ink">{t.title}</div>
                  <div className="text-xs text-stone">{t.text.split(".")[0]}.</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------------- SHOP BY CATEGORY ---------------- */}
      <section className="vv-container py-16">
        <SectionHead eyebrow="shop by category" title="Find your kind of surprise" center />
        <Reveal stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_TILES.map((c) => (
            <Link
              key={c.name}
              href={c.href}
              className="lift group relative aspect-[4/5] overflow-hidden rounded-[var(--radius-soft)] border border-line"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.img} alt={c.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <h3 className="font-display text-xl font-bold text-white drop-shadow">{c.name}</h3>
                <p className="mt-0.5 text-sm font-medium text-white/90">{c.sub} →</p>
              </div>
            </Link>
          ))}
        </Reveal>
      </section>

      {/* ---------------- MYSTERY BOX (signature) ---------------- */}
      <section id="mystery-box" className="border-y border-line surface-cream scroll-mt-20">
        <div className="vv-container grid items-start gap-10 py-16 lg:grid-cols-[1fr_1.1fr]">
          <div className="lg:sticky lg:top-24">
            <span className="chip chip-accent">★ our signature</span>
            <h2 className="mt-4 text-3xl font-bold text-ink sm:text-4xl">The Mystery Box</h2>
            <p className="mt-3 text-stone">{MYSTERY_BOX.blurb}</p>
            <div className="mt-6 overflow-hidden rounded-[var(--radius-soft)] border border-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={MYSTERY_BOX.image} alt="The Mystery Box" className="aspect-[5/4] w-full object-cover" />
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              {[
                { k: "From", v: inr(MYSTERY_BOX.minPrice) },
                { k: "Up to", v: inr(MYSTERY_BOX.maxPrice) },
                { k: "Hand-packed", v: "always" },
              ].map((s) => (
                <div key={s.k} className="card p-3">
                  <div className="text-xs text-mute">{s.k}</div>
                  <div className="mt-0.5 text-sm font-bold text-ink">{s.v}</div>
                </div>
              ))}
            </div>
          </div>
          <BuyBox />
        </div>
      </section>

      {/* ---------------- SHOP BY VIBE ---------------- */}
      <VibeBoxes />

      {/* ---------------- BEST SELLERS ---------------- */}
      <section className="vv-container py-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionHead eyebrow="loved right now" title="Best sellers" />
          <Link href="/products" className="inline-flex items-center gap-1 text-sm font-medium text-clay hover:underline">
            View all <Icon.arrow width={16} height={16} />
          </Link>
        </div>
        <Reveal className="mt-10">
          <CatalogGrid products={bestSellers} />
        </Reveal>
      </section>

      {/* ---------------- LUCKY GIFT DRAW ---------------- */}
      <LuckyGift />

      {/* ---------------- REVIEWS (real only) ---------------- */}
      {userReviews.length > 0 && (
        <section className="vv-container py-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SectionHead eyebrow="real customers" title="They loved opening theirs" />
            <Link href="/reviews" className="inline-flex items-center gap-1 text-sm font-medium text-clay hover:underline">
              All reviews <Icon.arrow width={16} height={16} />
            </Link>
          </div>
          <Reveal stagger className="mt-10 grid gap-6 md:grid-cols-3">
            {userReviews.map((r) => <UserReviewCard key={r.id} review={r} />)}
          </Reveal>
        </section>
      )}

      {/* ---------------- INSTAGRAM GALLERY ---------------- */}
      <section className="border-y border-line surface-cream">
        <div className="vv-container py-16">
          <SectionHead eyebrow="@clueandcharm" title="Fresh from the vault" sub="Tag us to be featured on our page." center />
          <Reveal stagger className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {GALLERY.map((g, i) => (
              <a
                key={i}
                href="https://instagram.com/clueandcharm"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square overflow-hidden rounded-xl border border-line"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.img} alt={g.cap} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-ink/70 to-transparent p-3 opacity-0 transition-opacity group-hover:opacity-100">
                  <span className="text-xs font-medium text-cream">{g.cap}</span>
                </div>
                <span className="absolute right-2 top-2 text-cream/90 opacity-0 transition-opacity group-hover:opacity-100">
                  <Icon.instagram width={16} height={16} />
                </span>
              </a>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ---------------- NEWSLETTER ---------------- */}
      <section className="relative overflow-hidden" style={{ background: "var(--nav-bg)" }}>
        <div className="pointer-events-none absolute inset-0 opacity-50">
          <div className="absolute left-[10%] top-[-3rem] h-56 w-56 rounded-full blur-3xl" style={{ background: "color-mix(in srgb, var(--color-gold) 40%, transparent)" }} />
          <div className="absolute right-[22%] bottom-[-3rem] h-56 w-56 rounded-full blur-3xl" style={{ background: "color-mix(in srgb, var(--color-clay) 70%, transparent)" }} />
        </div>
        <div className="vv-container relative grid items-center gap-8 py-14 md:grid-cols-[1.35fr_1fr] md:py-14">
          <div className="text-center md:text-left">
            <h2 className="text-3xl font-bold md:text-4xl" style={{ color: "#fff" }}>
              Join the club — <span style={{ color: "var(--color-gold)" }}>10% off</span> your first surprise
            </h2>
            <p className="mx-auto mt-3 max-w-md text-white/70 md:mx-0">
              New drops, little offers, and first dibs on festival boxes. No spam, ever.
            </p>
            <div className="mt-6">
              <NewsletterSignup />
            </div>
          </div>
          <div className="hidden justify-center md:flex">
            <HeroMascot />
          </div>
        </div>
      </section>
    </>
  );
}

function SectionHead({
  eyebrow,
  title,
  sub,
  center,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
  center?: boolean;
}) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">{title}</h2>
      {sub && <p className="mt-3 text-stone">{sub}</p>}
    </div>
  );
}
