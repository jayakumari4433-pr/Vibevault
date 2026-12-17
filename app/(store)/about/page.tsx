import type { Metadata } from "next";
import Link from "next/link";
import { trustPoints, honestPromise } from "@/lib/content";
import { Icon } from "@/components/icons";
import { LogoMark } from "@/components/Logo";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About & Trust",
  description: "Who we are and why you can trust us — a real, tiny team in India.",
};

const stats = [
  { value: "100%", label: "Hand-packed" },
  { value: "Pan-India", label: "Tracked shipping" },
  { value: "₹70+", label: "Start small" },
  { value: "Real", label: "Humans on WhatsApp" },
];

export default async function AboutPage() {
  const { whatsapp } = await getSettings();
  return (
    <div className="relative overflow-hidden">
      {/* soft ambient glows */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--color-gold) 40%, transparent), transparent 70%)" }}
      />

      <div className="vv-container relative py-16 sm:py-20">
        {/* ── hero ───────────────────────────────── */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="relative mx-auto grid h-20 w-20 place-items-center">
            <span
              className="absolute inset-0 rounded-[1.5rem] opacity-70 blur-xl"
              style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--color-clay) 45%, transparent), transparent 70%)" }}
            />
            <LogoMark className="relative h-16 w-16 animate-float" />
          </span>
          <span className="eyebrow mt-6 block">our promise</span>
          <h1 className="mt-2 text-4xl font-bold text-ink sm:text-5xl">
            We sell a <span className="text-gradient">feeling</span>, not a price tag
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-stone">
            Clue &amp; Charm is a small, independent team in India obsessed with that
            first-open grin. We don&apos;t shout about how much you get — we care
            that it <em>feels</em> like you. You leave us a little note about
            what you&apos;re hoping for; a real person packs it by hand.
          </p>
          <div className="mx-auto mt-6 h-px w-24 bg-gradient-to-r from-transparent via-gold to-transparent" />
        </div>

        {/* ── stats ──────────────────────────────── */}
        <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="card flex min-h-[9rem] flex-col items-center justify-center p-5 text-center transition-shadow duration-300 hover:shadow-[var(--shadow-lift)]"
            >
              <div className="text-2xl font-bold text-gradient sm:text-3xl">{s.value}</div>
              <span className="mt-2.5 h-px w-8 bg-gold/60" />
              <div className="mt-2.5 text-xs font-medium uppercase tracking-wide text-stone">{s.label}</div>
            </div>
          ))}
        </div>

        {/* ── why trust us ───────────────────────── */}
        <div className="mx-auto mt-20 max-w-4xl">
          <div className="text-center">
            <span className="eyebrow block">the promise, kept</span>
            <h2 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">Why you can trust us</h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {trustPoints.map((t) => {
              const I = Icon[t.icon as keyof typeof Icon];
              return (
                <div key={t.title} className="card lift flex items-start gap-4 p-6">
                  <span
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white shadow-[var(--shadow-soft)] ring-1 ring-gold/40"
                    style={{ background: "linear-gradient(135deg, var(--color-clay), var(--color-clay-deep))" }}
                  >
                    <I width={22} height={22} />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-ink">{t.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-stone">{t.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── honest bit ─────────────────────────── */}
        <div
          className="relative mx-auto mt-20 max-w-3xl overflow-hidden rounded-[var(--radius-soft)] p-8 text-white shadow-[var(--shadow-lift)] md:p-12"
          style={{ background: "linear-gradient(135deg, var(--color-clay-deep), var(--color-clay))" }}
        >
          {/* decorative glows + texture */}
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-25 blur-3xl"
            style={{ background: "radial-gradient(circle, var(--color-gold), transparent 70%)" }}
          />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "18px 18px" }}
          />
          <div className="relative">
            <h2 className="flex items-center gap-2.5 text-2xl font-bold sm:text-3xl" style={{ color: "#fff" }}>
              {honestPromise.title}
              <Icon.heart width={24} height={24} className="text-gold" />
            </h2>
            <ul className="mt-5 grid gap-3">
              {honestPromise.points.map((p, i) => (
                <li key={i} className="flex gap-3 text-white/90">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/15 ring-1 ring-gold/40">
                    <Icon.check width={14} height={14} className="text-gold" />
                  </span>
                  <span className="leading-relaxed">{p}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="btn font-semibold shadow-[var(--shadow-soft)]"
                style={{ background: "linear-gradient(100deg, var(--color-gold), #e7c36b)", color: "#4a1420" }}
              >
                Shop a surprise
              </Link>
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn font-semibold text-white ring-1 ring-white/35 hover:bg-white/10"
                style={{ background: "transparent" }}
              >
                <Icon.whatsapp width={18} height={18} /> Chat with us
              </a>
            </div>
          </div>
        </div>

        {/* ── signature ──────────────────────────── */}
        <p className="mx-auto mt-10 max-w-3xl text-center text-sm text-stone">
          Made with care in India 🇮🇳 — by people who&apos;d love you to open a little magic.
        </p>
      </div>
    </div>
  );
}
