import type { Metadata } from "next";
import Link from "next/link";
import { trustPoints } from "@/lib/content";
import { UserReviewCard } from "@/components/UserReviewCard";
import { listApprovedReviews } from "@/lib/reviews-store";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { Reveal } from "@/components/motion/Reveal";
import { SpinWheel } from "@/components/SpinWheel";
import { VibeBoxes } from "@/components/VibeBoxes";
import { getVisibleBoxes } from "@/lib/boxes";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mystery Jewellery Boxes Online in India",
  description:
    "Buy hand-packed mystery jewellery boxes online in India from ₹499. Pick a theme, leave a little note, and unbox 10–15 surprise jewellery pieces — rings, pendants, earrings & more. Free shipping over ₹249, COD available.",
  alternates: { canonical: "/" },
};

const EXPERIENCE: [keyof typeof Icon, string, string][] = [
  ["sparkle", "Pick Your Style", "Choose a mystery box that matches your style."],
  ["truck", "Receive Your Box", "A hand-packed mystery box delivered to your doorstep."],
  ["heart", "Discover the Mystery", "Unbox 10–15 unique jewellery pieces."],
];

const LOVE: [keyof typeof Icon, string][] = [
  ["box", "Curated with love"],
  ["star", "Unique, hard-to-find designs"],
  ["sparkle", "A new surprise every time"],
  ["heart", "Thoughtful & gift-ready"],
];

const FAQS: [string, string][] = [
  ["What is a mystery jewellery box?", "A hand-packed box of 10–15 surprise jewellery pieces, curated to a theme you pick — you don't see the exact pieces until it arrives. That's the charm."],
  ["How many pieces are inside?", "Every box contains 10–15 pieces — rings, pendants, earrings, charms and more, matched to your chosen style."],
  ["Can I choose specific items?", "You pick the theme and leave a little note about your style, and our team curates the pieces for you. The surprise is the whole experience!"],
  ["How long does delivery take?", "Orders are packed in 1–2 working days and delivered pan-India, usually within 4–7 days, with WhatsApp tracking the whole way."],
];

export default async function HomePage() {
  const userReviews = (await listApprovedReviews()).slice(0, 6);
  const boxes = await getVisibleBoxes();

  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-mystery.jpg"
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover object-[70%_center]"
        />
        {/* legibility overlay — darker on the left where the text sits */}
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(90deg, rgba(38,8,18,0.94) 0%, rgba(38,8,18,0.82) 34%, rgba(38,8,18,0.4) 62%, rgba(38,8,18,0.06) 100%)" }}
        />

        <div className="vv-container relative flex min-h-[460px] flex-col justify-center py-16 md:min-h-[560px] md:py-24">
          <div className="max-w-xl animate-in">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-white/5 px-4 py-1.5 text-sm font-semibold text-gold backdrop-blur">
              <Icon.sparkle width={15} height={15} /> Mystery Jewellery Boxes
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] sm:text-5xl md:text-6xl" style={{ color: "#fff" }}>
              Jewellery with
              <br />a Hint of{" "}
              <span className="italic" style={{ color: "var(--color-gold)" }}>Mystery</span>
            </h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-white/80">
              Curated mystery boxes filled with unique, aesthetic jewellery pieces to match your style.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/category/mystery" className="btn btn-accent h-12 px-7 text-base">
                Explore mystery boxes <Icon.arrow width={18} height={18} />
              </Link>
              <Link
                href="/about"
                className="btn h-12 px-7 text-base font-semibold text-gold ring-1 ring-gold/50 transition-colors hover:bg-white/10"
                style={{ background: "transparent" }}
              >
                How it works
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-white/85">
              <span className="inline-flex items-center gap-2">
                <Icon.box width={18} height={18} className="text-gold" /> 10–15 Surprise Pieces
              </span>
              <span className="hidden h-4 w-px bg-white/25 sm:block" />
              <span className="inline-flex items-center gap-2">
                <Icon.sparkle width={18} height={18} className="text-gold" /> Unique &amp; Aesthetic Designs
              </span>
              <span className="hidden h-4 w-px bg-white/25 sm:block" />
              <span className="inline-flex items-center gap-2">
                <Icon.heart width={18} height={18} className="text-gold" /> Hand-packed with Care
              </span>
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

      {/* ---------------- SHOP BY VIBE (the products) ---------------- */}
      <VibeBoxes boxes={boxes} />

      {/* ---------------- THE MYSTERY BOX EXPERIENCE (dark band) ---------------- */}
      <section
        className="relative overflow-hidden border-y border-line"
        style={{ background: "linear-gradient(120deg, var(--nav-bg), color-mix(in srgb, var(--color-clay) 85%, #000))" }}
      >
        <div className="pointer-events-none absolute inset-0 opacity-50">
          <div className="absolute left-[8%] top-[-3rem] h-56 w-56 rounded-full blur-3xl" style={{ background: "color-mix(in srgb, var(--color-gold) 30%, transparent)" }} />
          <div className="absolute right-[12%] bottom-[-4rem] h-56 w-56 rounded-full blur-3xl" style={{ background: "color-mix(in srgb, var(--color-clay) 70%, transparent)" }} />
        </div>
        <div className="vv-container relative grid items-center gap-8 py-14 md:grid-cols-[auto_1fr] md:gap-12">
          <div className="md:border-r md:border-white/15 md:pr-12">
            <span className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: "var(--color-gold)" }}>how it works</span>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl" style={{ color: "#fff" }}>
              The Mystery<br className="hidden sm:block" /> Box Experience
            </h2>
            <p className="mt-2 text-sm text-white/70">A little surprise, a lot of charm.</p>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            {EXPERIENCE.map(([icon, title, desc], i) => {
              const I = Icon[icon];
              return (
                <div key={title} className="flex flex-col items-center gap-3 text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-full ring-1 ring-gold/40" style={{ background: "rgba(255,255,255,0.08)", color: "var(--color-gold)" }}>
                    <I width={24} height={24} />
                  </span>
                  <div className="font-display text-base font-bold" style={{ color: "#fff" }}>{i + 1}. {title}</div>
                  <p className="text-sm leading-relaxed text-white/70">{desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------- SPIN TO WIN ---------------- */}
      <SpinWheel />

      {/* ---------------- OUR STORY TEASER (light band) ---------------- */}
      <section className="border-y border-line surface-cream py-16">
        <div className="vv-container">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
          <div className="overflow-hidden rounded-[var(--radius-soft)] border border-line shadow-[var(--shadow-soft)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/vibe/dark-romance.jpg" alt="The Clue & Charm story" className="aspect-[4/3] w-full object-cover" />
          </div>
          <div>
            <span className="eyebrow block">our story</span>
            <h2 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">The Clue &amp; Charm story</h2>
            <div className="mt-4 h-px w-20 bg-gradient-to-r from-gold to-transparent" />
            <p className="mt-5 leading-relaxed text-stone">
              Born from a love for mysteries, aesthetics and all things beautiful — Clue &amp; Charm
              creates curated jewellery experiences that feel personal, exciting and a little magical.
            </p>
            <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {LOVE.map(([icon, label]) => {
                const I = Icon[icon];
                return (
                  <li key={label} className="flex items-center gap-2.5 text-sm text-stone">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-clay">
                      <I width={15} height={15} />
                    </span>
                    {label}
                  </li>
                );
              })}
            </ul>
            <Link href="/about" className="btn btn-accent mt-7 h-12 px-7 text-base">
              Read our story <Icon.arrow width={18} height={18} />
            </Link>
          </div>
        </div>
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

      {/* ---------------- FAQ (light band) ---------------- */}
      <section className="border-y border-line surface-cream py-16">
        <div className="vv-container">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <span className="eyebrow block">good to know</span>
            <h2 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">Frequently asked questions</h2>
            <div className="mx-auto mt-4 h-px w-20 bg-gradient-to-r from-transparent via-gold to-transparent" />
          </div>
          <div className="mt-8 space-y-3">
            {FAQS.map(([q, a]) => (
              <details key={q} className="card group p-5 [&_summary]:cursor-pointer">
                <summary className="flex items-center justify-between gap-4 font-semibold text-ink marker:content-['']">
                  {q}
                  <span className="shrink-0 text-xl leading-none text-clay transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-stone">{a}</p>
              </details>
            ))}
          </div>
        </div>
        </div>
      </section>

      {/* ---------------- NEWSLETTER ---------------- */}
      <section className="relative overflow-hidden" style={{ background: "var(--nav-bg)" }}>
        <div className="pointer-events-none absolute inset-0 opacity-50">
          <div className="absolute left-[10%] top-[-3rem] h-56 w-56 rounded-full blur-3xl" style={{ background: "color-mix(in srgb, var(--color-gold) 40%, transparent)" }} />
          <div className="absolute right-[22%] bottom-[-3rem] h-56 w-56 rounded-full blur-3xl" style={{ background: "color-mix(in srgb, var(--color-clay) 70%, transparent)" }} />
        </div>
        <div className="vv-container relative py-14">
          <div className="mx-auto max-w-2xl text-center">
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
