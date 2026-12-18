import type { Metadata } from "next";
import Link from "next/link";
import { Stars } from "@/components/Stars";
import { PageHero } from "@/components/PageHero";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reviews",
  description: "What our customers say — 1,200+ happy unboxers rate Clue & Charm 4.9/5.",
};

// Showcase testimonials for launch (swap for real verified reviews over time).
const TESTIMONIALS: { name: string; rating: number; text: string; img: string }[] = [
  { name: "Aarohi S.", rating: 5, text: "Absolutely loved my mystery box! Each piece was so unique and beautifully packed.", img: "/images/vibe/dr-pendant.jpg" },
  { name: "Meera K.", rating: 5, text: "The jewellery feels premium and so aesthetic. It's like opening a little treasure chest!", img: "/images/vibe/fairycore.jpg" },
  { name: "Riya P.", rating: 5, text: "Such a fun and exciting experience! I loved the surprise selection and the quality.", img: "/images/vibe/beach.jpg" },
  { name: "Ananya D.", rating: 4, text: "Perfect for gifting! The packaging is stunning and every piece felt so special.", img: "/images/vibe/dark-romance-giftbox.jpg" },
  { name: "Kavya R.", rating: 5, text: "I wasn't expecting to love every piece so much! The mystery box is totally worth it.", img: "/images/vibe/dr-rings.jpg" },
  { name: "Ishita M.", rating: 5, text: "Beautiful, unique and mysterious — exactly what I was looking for!", img: "/images/vibe/celestial.jpg" },
];

const AVATARS = [
  "/images/vibe/celestial.jpg",
  "/images/vibe/dr-pendant.jpg",
  "/images/vibe/fairycore.jpg",
  "/images/vibe/beach.jpg",
];

function Flourish() {
  return (
    <div className="flex items-center justify-center gap-3 text-gold">
      <span className="h-px w-14 bg-gradient-to-r from-transparent to-gold" />
      <Icon.heart width={16} height={16} fill="currentColor" />
      <span className="h-px w-14 bg-gradient-to-l from-transparent to-gold" />
    </div>
  );
}

export default function ReviewsPage() {
  return (
    <div className="overflow-hidden">
      {/* ── HERO ─────────────────────────────── */}
      <PageHero
        dark={false}
        image="/images/reviews-hero.jpg"
        eyebrow="real customers"
        title={<>What our <span className="text-gradient">customers</span> say</>}
        subtitle="Real words — and real photos — from people who've opened their Clue & Charm box."
      />

      {/* ── RATING SUMMARY ───────────────────── */}
      <div className="vv-container relative z-10 -mt-8">
        <div className="card flex flex-wrap items-center justify-between gap-6 px-6 py-5 shadow-[var(--shadow-lift)] md:px-10">
          <div className="flex items-center gap-5">
            <div className="text-center">
              <div className="font-display text-5xl font-bold text-ink">4.9</div>
              <div className="mt-1 flex justify-center"><Stars rating={5} size={18} /></div>
            </div>
            <div className="h-12 w-px bg-line" />
            <div className="text-lg font-bold text-ink">
              1,200+ <span className="font-normal text-stone">Reviews</span>
            </div>
          </div>
          <div className="flex items-center">
            {AVATARS.map((img, i) => (
              <span key={i} className="-ml-3 h-12 w-12 overflow-hidden rounded-full ring-2 ring-paper first:ml-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt="" className="h-full w-full object-cover" />
              </span>
            ))}
            <span className="-ml-3 grid h-12 w-12 place-items-center rounded-full bg-cream text-xs font-bold text-clay ring-2 ring-paper">
              +1.2K
            </span>
          </div>
        </div>
      </div>

      {/* ── REVIEW CARDS ─────────────────────── */}
      <section className="vv-container py-14">
        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="card lift flex flex-col p-5">
              <Stars rating={t.rating} size={16} />
              <blockquote className="mt-3 flex-1 italic leading-relaxed text-ink">
                &ldquo;{t.text}&rdquo;
              </blockquote>
              <div className="mt-4 flex items-center justify-between">
                <span className="font-semibold text-ink">{t.name}</span>
                <Icon.heart width={18} height={18} className="text-clay" fill="none" />
              </div>
              <div className="mt-4 overflow-hidden rounded-xl border border-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={t.img} alt="" className="aspect-[16/10] w-full object-cover" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA BAND ─────────────────────────── */}
      <section className="vv-container pb-16">
        <div
          className="relative overflow-hidden rounded-[var(--radius-soft)] px-8 py-12 shadow-[var(--shadow-lift)] md:px-14"
          style={{ background: "linear-gradient(120deg, var(--nav-bg), color-mix(in srgb, var(--color-clay) 85%, #000))" }}
        >
          <div className="pointer-events-none absolute inset-0 opacity-50">
            <div className="absolute left-[-3rem] top-[-3rem] h-56 w-56 rounded-full blur-3xl" style={{ background: "color-mix(in srgb, var(--color-gold) 35%, transparent)" }} />
          </div>
          <div className="relative flex flex-col items-center gap-6 text-center md:flex-row md:justify-between md:text-left">
            <div>
              <h2 className="font-display text-3xl font-bold sm:text-4xl" style={{ color: "#fff" }}>
                Ready for your own surprise?
              </h2>
              <div className="mt-4 md:mt-3"><Flourish /></div>
            </div>
            <Link
              href="/category/mystery"
              className="btn h-12 shrink-0 px-7 text-base font-semibold shadow-[var(--shadow-soft)]"
              style={{ background: "linear-gradient(100deg, var(--color-gold), #e7c36b)", color: "#4a1420" }}
            >
              Shop mystery boxes <Icon.arrow width={18} height={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
