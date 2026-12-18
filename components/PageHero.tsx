import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icons";

/**
 * One shared hero for every page — full-bleed banner, text on the left.
 * `dark`: dark image → white text (default). Otherwise light image → dark text.
 */
export function PageHero({
  eyebrow,
  title,
  subtitle,
  image,
  dark = true,
  cta,
}: {
  eyebrow: string;
  title: ReactNode;
  subtitle?: string;
  image: string;
  dark?: boolean;
  cta?: { href: string; label: string };
}) {
  const overlay = dark
    ? "linear-gradient(90deg, rgba(38,8,18,0.92) 0%, rgba(38,8,18,0.78) 34%, rgba(38,8,18,0.4) 62%, rgba(38,8,18,0.06) 100%)"
    : "linear-gradient(90deg, rgba(250,244,234,0.94) 0%, rgba(250,244,234,0.80) 30%, rgba(250,244,234,0.32) 55%, rgba(250,244,234,0.02) 80%)";

  return (
    <section className="relative overflow-hidden border-b border-line">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover object-center" />
      <div className="absolute inset-0" style={{ background: overlay }} />
      <div className="vv-container relative flex min-h-[360px] flex-col justify-center py-14 md:min-h-[440px] md:py-20">
        <div className="max-w-xl animate-in">
          <span className="eyebrow block" style={dark ? { color: "var(--color-gold)" } : undefined}>{eyebrow}</span>
          <h1
            className="mt-3 font-display text-4xl font-bold leading-[1.1] sm:text-5xl md:text-6xl"
            style={{ color: dark ? "#fff" : "var(--color-ink)" }}
          >
            {title}
          </h1>
          {subtitle && (
            <p className="mt-5 max-w-md text-lg leading-relaxed" style={{ color: dark ? "rgba(255,255,255,0.82)" : "var(--color-stone)" }}>
              {subtitle}
            </p>
          )}
          {cta && (
            <Link href={cta.href} className="btn btn-accent mt-8 h-12 px-7 text-base">
              {cta.label} <Icon.arrow width={18} height={18} />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
