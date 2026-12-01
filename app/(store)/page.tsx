import Link from "next/link";
import { trustPoints } from "@/lib/content";
import { MYSTERY_BOX } from "@/lib/box";
import { readCatalog } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { inr } from "@/lib/format";
import { BuyBox } from "@/components/BuyBox";
import { CatalogGrid } from "@/components/CatalogGrid";
import { UserReviewCard } from "@/components/UserReviewCard";
import { listApprovedReviews } from "@/lib/reviews-store";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { Reveal } from "@/components/motion/Reveal";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

const GALLERY = [
  { img: "/images/jewellery.jpg", cap: "the everyday edit ✨" },
  { img: "/images/ring.jpg", cap: "it's giving main character" },
  { img: "/images/pendant.jpg", cap: "close to the heart 🤍" },
  { img: "/images/jewellery-extra.jpg", cap: "statement season" },
  { img: "/images/customize.jpg", cap: "wrapped with love 🎀" },
];

export default async function HomePage() {
  const catalog = readCatalog();
  const settings = await getSettings();

  const categories = catalog.categories.map((c) => ({
    ...c,
    image: catalog.products.find((p) => p.categoryId === c.id && p.image)?.image ?? "/images/jewellery.jpg",
    count: catalog.products.filter((p) => p.categoryId === c.id && p.active).length,
  }));

  const bestSellers = catalog.products.filter((p) => p.active).slice(0, 6);
  const userReviews = listApprovedReviews().slice(0, 6);

  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-[-6rem] top-[-8rem] h-[28rem] w-[28rem] rounded-full bg-[var(--accent-soft)] blur-[120px]" />
          <div className="absolute right-[-6rem] bottom-[-6rem] h-80 w-80 rounded-full bg-gold/10 blur-[110px]" />
        </div>

        <div className="vv-container grid items-center gap-10 py-12 md:grid-cols-2 md:py-20">
          <div className="animate-in">
            <span className="chip chip-accent">
              <Icon.sparkle width={14} height={14} /> India&apos;s feel-good mystery jewellery
            </span>
            <h1 className="mt-5 text-5xl font-bold leading-[1.02] text-ink sm:text-6xl">
              Follow the clue.
              <span className="block text-gradient">Find the charm.</span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-stone">
              A hand-packed surprise, matched to your note. Pick your price —
              from <span className="font-semibold text-ink">{inr(MYSTERY_BOX.minPrice)}</span>{" "}
              to {inr(MYSTERY_BOX.maxPrice)} — and open something made to feel like you.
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
                <Icon.star width={16} height={16} className="text-gold" /> 4.9/5 loved
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Icon.lock width={15} height={15} className="text-clay" /> Secure checkout
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Icon.truck width={16} height={16} className="text-clay" /> Free over {inr(settings.freeShippingAbove)}
              </span>
            </div>
          </div>

          {/* hero image */}
          <div className="relative mx-auto w-full max-w-md animate-in">
            <div className="card overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/jewellery.jpg" alt="Clue & Charm jewellery" className="aspect-[4/5] w-full object-cover" />
            </div>
            <div className="absolute -bottom-4 -left-4 card flex items-center gap-2 px-4 py-3 text-sm animate-float">
              <Icon.heart width={18} height={18} className="text-clay" />
              <span className="font-semibold text-ink">hand-packed in India</span>
            </div>
            <div className="absolute -right-3 -top-3 card flex items-center gap-2 px-4 py-2.5 text-sm animate-float" style={{ animationDelay: "-2s" }}>
              <span className="text-gold">★</span>
              <span className="font-semibold text-ink">2,000+ unboxed</span>
            </div>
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
        <Reveal stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-[var(--radius-soft)] border border-line"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.image} alt={c.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <h3 className="font-display text-xl font-bold text-cream">{c.name}</h3>
                <p className="mt-0.5 text-sm text-cream/85">{c.count} to explore →</p>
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

      {/* ---------------- OFFERS STRIP ---------------- */}
      <section className="vv-container pb-16">
        <div className="card tint p-8 text-center md:p-10">
          <h2 className="text-2xl font-bold text-ink sm:text-3xl">First order? Enjoy 10% off 🎁</h2>
          <p className="mx-auto mt-2 max-w-md text-stone">
            Use code{" "}
            <span className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 font-mono font-bold text-clay-deep">FIRST10</span>{" "}
            at checkout.
          </p>
          <Link href="/products" className="btn btn-accent mt-5 h-11 px-7">Shop the drop</Link>
        </div>
      </section>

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
      <section className="vv-container py-16">
        <div className="card tint p-10 text-center md:p-14">
          <h2 className="mx-auto max-w-xl text-3xl font-bold text-ink md:text-4xl">
            Join the club — <span className="text-gradient">10% off</span> your first surprise
          </h2>
          <p className="mx-auto mt-3 max-w-md text-stone">
            New drops, little offers, and first dibs on festival boxes. No spam, ever.
          </p>
          <div className="mt-6">
            <NewsletterSignup />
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
