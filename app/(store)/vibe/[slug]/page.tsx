import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getBox, getVisibleBoxes } from "@/lib/boxes";
import { VibeBuy } from "@/components/VibeBuy";
import { WishlistButton } from "@/components/WishlistButton";
import { VibeSparkle } from "@/components/VibeSparkle";
import { VibeGallery } from "@/components/VibeGallery";
import { listApprovedReviews } from "@/lib/reviews-store";
import { Stars } from "@/components/Stars";
import { inr } from "@/lib/format";
import { Icon } from "@/components/icons";
import { JsonLd, SITE_URL } from "@/components/JsonLd";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const v = await getBox(slug);
  if (!v) return { title: "Mystery Box" };
  return {
    title: `${v.name} Mystery Box`,
    description: `${v.tagline} A hand-packed ${v.name} jewellery mystery box with 5–7 surprise pieces, from ${inr(v.price)}.`,
    alternates: { canonical: `/vibe/${v.slug}` },
    openGraph: { title: `${v.name} Mystery Box · Clue & Charm`, description: v.tagline, url: `/vibe/${v.slug}`, type: "website", images: v.img ? [{ url: v.img }] : undefined },
  };
}

const TRUST = [
  ["truck", "Free Shipping", "over ₹999"],
  ["box", "Secure Packaging", "Gift Ready"],
  ["refresh", "Easy Returns", "Within 7 Days"],
  ["lock", "100% Secure", "Payment"],
  ["sparkle", "Skin-Friendly", "& Durable"],
] as const;

const FAQS = [
  ["How many items are in the box?", "Each box includes 5–7 hand-picked jewellery pieces, curated to the theme."],
  ["Will I get the same items as others?", "No — every box is a unique surprise. The exact pieces stay a mystery until you open it."],
  ["Can I gift this to someone?", "Absolutely. Every box arrives gift-ready in premium packaging."],
  ["What is the return or exchange policy?", "Because each box is a surprise, mystery boxes aren't returnable — but if anything arrives damaged, message us and we'll make it right."],
] as const;

export default async function VibePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const v = await getBox(slug);
  // Not found, or hidden / trashed → not shoppable.
  if (!v || v.status !== "visible") notFound();

  const visible = await getVisibleBoxes();
  const others = visible.filter((x) => x.slug !== v.slug).slice(0, 5);
  const original = Math.round(v.price / 0.75);
  const save = original - v.price;
  const gallery = [v.img].filter(Boolean) as string[];
  const RATING = 4.9;
  const REVIEW_COUNT = 728;
  const real = (await listApprovedReviews()).slice(0, 3);
  const sampleReviews = [
    { id: "s1", name: "Ritika S.", rating: 5, text: "The packaging is so beautiful and the jewellery is even better! Totally worth it.", photo: gallery[2] ?? v.img },
    { id: "s2", name: "Ananya P.", rating: 5, text: "Loved the surprise! Everything fits the theme perfectly.", photo: gallery[0] ?? v.img },
    { id: "s3", name: "Megha K.", rating: 5, text: "Such unique pieces! Felt like opening a little treasure box.", photo: gallery[1] ?? v.img },
  ];
  const reviewCards =
    real.length >= 3
      ? real.map((r) => ({ id: r.id, name: r.name, rating: r.rating, text: r.text, photo: r.media?.[0]?.url ?? gallery[0] ?? v.img }))
      : sampleReviews;

  const FEATURES = [
    ["box", "5–7 Mystery Jewellery Pieces"],
    ["sparkle", "Premium, Long-Lasting Quality"],
    ["heart", `Curated with a ${v.name} Theme`],
    ["star", "Every Box is a Surprise"],
  ] as const;

  const WHY = [
    ["sparkle", "A unique, thrill-filled unboxing experience"],
    ["heart", "Curated with love and a captivating theme"],
    ["box", "Perfect for gifting (or treating yourself!)"],
    ["star", "Limited edition — once it's gone, it's gone"],
  ] as const;

  const STEPS = [
    ["cart", "Order Your Box", "Choose your favourite mystery box."],
    ["box", "We Curate It", "Our team hand-picks surprise jewellery for you."],
    ["sparkle", "Unbox the Magic", "Receive your box and discover what's inside!"],
  ] as const;

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${v.name} Mystery Box`,
    description: v.tagline || v.desc || `A hand-packed ${v.name} jewellery mystery box.`,
    image: v.img ? [`${SITE_URL}${v.img}`] : undefined,
    brand: { "@type": "Brand", name: "Clue & Charm" },
    offers: {
      "@type": "Offer",
      price: v.price,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/vibe/${v.slug}`,
    },
    aggregateRating: { "@type": "AggregateRating", ratingValue: RATING, reviewCount: REVIEW_COUNT },
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Shop", item: `${SITE_URL}/category/mystery` },
      { "@type": "ListItem", position: 2, name: `${v.name} Mystery Box`, item: `${SITE_URL}/vibe/${v.slug}` },
    ],
  };

  return (
    <>
      <JsonLd data={[productLd, breadcrumbLd]} />
      <VibeSparkle slug={v.slug} />

      {/* ---------------- PRODUCT HERO ---------------- */}
      <section className="vv-container pt-6">
        <nav className="text-sm text-mute">
          <Link href="/" className="hover:text-ink">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/#mystery-box" className="hover:text-ink">Mystery Boxes</Link>
          <span className="mx-2">/</span>
          <span className="text-stone">{v.name}</span>
        </nav>

        <div className={`mt-6 grid items-center gap-10 ${v.heroImageLeft ? "lg:grid-cols-[3fr_2fr]" : "lg:grid-cols-[2fr_3fr]"}`}>
          {/* info */}
          <div className={v.heroImageLeft ? "lg:order-2" : "lg:order-1"}>
            <span className="inline-block rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide text-white" style={{ background: v.deep }}>Bestseller</span>
            <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl" style={{ color: v.deep }}>{v.name} Mystery Box</h1>
            <p className="mt-3 max-w-md text-stone">{v.tagline}</p>

            <div className="mt-4 inline-flex items-center gap-2 text-sm">
              <Stars rating={RATING} /> <span className="font-bold text-ink">{RATING}</span>
              <span className="text-stone">({REVIEW_COUNT} reviews)</span>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="text-3xl font-bold text-ink">{inr(v.price)}</span>
              <span className="text-lg text-mute line-through">{inr(original)}</span>
              <span className="rounded-full px-3 py-1 text-sm font-bold" style={{ background: `color-mix(in srgb, ${v.deep} 12%, transparent)`, color: v.deep }}>You save {inr(save)} (25% Off)</span>
            </div>

            <ul className="mt-6 space-y-2.5">
              {FEATURES.map(([icon, text]) => {
                const I = Icon[icon as keyof typeof Icon];
                return (
                  <li key={text} className="flex items-center gap-3 text-ink">
                    <I width={18} height={18} style={{ color: v.deep }} />
                    <span className="font-medium">{text}</span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-7 flex items-center gap-3">
              <VibeBuy slug={v.slug} name={`${v.name} Mystery Box`} price={v.price} label="Add to Cart" variant="deep" color={v.deep} image={v.img ?? v.giftbox} />
              <WishlistButton
                item={{
                  id: `vibe-${v.slug}-${v.price}`,
                  productId: `vibe-${v.slug}-${v.price}`,
                  name: `${v.name} Mystery Box`,
                  price: v.price,
                  href: `/vibe/${v.slug}`,
                  image: v.img ?? v.giftbox,
                  type: "jewellery",
                  category: `${v.name} Mystery Box`,
                }}
              />
            </div>
          </div>

          {/* gallery */}
          <div className={v.heroImageLeft ? "lg:order-1" : "lg:order-2"}>
            {gallery.length > 0 ? (
              <VibeGallery images={gallery} name={v.name} />
            ) : (
              <div className="aspect-[4/3] w-full rounded-[var(--radius-soft)]" style={{ background: `linear-gradient(140deg, ${v.from}, ${v.to})` }} />
            )}
          </div>
        </div>
      </section>

      {/* ---------------- TRUST STRIP ---------------- */}
      <section className="vv-container mt-12">
        <div className="card grid grid-cols-2 gap-4 px-6 py-5 sm:grid-cols-3 lg:grid-cols-5">
          {TRUST.map(([icon, a, b]) => {
            const I = Icon[icon as keyof typeof Icon];
            return (
              <div key={a} className="flex items-center gap-2.5">
                <I width={20} height={20} style={{ color: v.deep }} />
                <div className="text-sm leading-tight">
                  <div className="font-semibold text-ink">{a}</div>
                  <div className="text-xs text-stone">{b}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------------- WHAT'S INSIDE ---------------- */}
      <section className="vv-container py-16">
        <div className="grid items-center gap-10 md:grid-cols-2">
          {v.inside ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={v.inside} alt={`Inside the ${v.name} box`} className="aspect-[4/3] w-full rounded-[var(--radius-soft)] border border-line object-cover shadow-[var(--shadow-soft)]" />
          ) : v.img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={v.img} alt={v.name} className="aspect-[4/3] w-full rounded-[var(--radius-soft)] border border-line object-cover shadow-[var(--shadow-soft)]" />
          ) : (
            <div className="grid aspect-[4/3] w-full place-items-center rounded-[var(--radius-soft)] text-8xl" style={{ background: `linear-gradient(140deg, ${v.from}, ${v.to})` }}>{v.emoji}</div>
          )}

          <div>
            <h2 className="font-display text-4xl font-bold text-ink">What&apos;s Inside?</h2>
            <p className="mt-3 max-w-md text-stone">
              A hand-picked surprise collection of jewellery pieces that match the {v.name} theme. You could
              receive any combination of:
            </p>
            {v.typeCards ? (
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {v.typeCards.map((t) => (
                  <div key={t.label} className="text-center">
                    <div className="overflow-hidden rounded-xl border border-line shadow-[var(--shadow-soft)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={t.img} alt={t.label} className="aspect-square w-full object-cover" />
                    </div>
                    <div className="mt-2 flex items-center justify-center gap-1 text-xs font-medium text-ink">
                      <span style={{ color: v.deep }}>🌿</span> {t.label}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={v.types ?? "/images/vibe/types-default.jpg"} alt="Jewellery types you could receive" className="mt-6 w-full" />
            )}
            <div className="mt-6 flex items-center gap-2 rounded-xl px-4 py-3 text-sm" style={{ background: `color-mix(in srgb, ${v.deep} 8%, transparent)`, color: v.deep }}>
              🎁 Each box includes 5–7 jewellery pieces. The exact items remain a surprise!
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- WHY YOU'LL LOVE IT ---------------- */}
      <section className="vv-container">
        <div className="relative overflow-hidden rounded-[var(--radius-soft)] px-6 py-8 md:px-10" style={{ background: `linear-gradient(120deg, color-mix(in srgb, ${v.deep} 72%, #000), ${v.deep})`, minHeight: "20rem" }}>
          {/* soft colour glows for depth */}
          <div className="pointer-events-none absolute inset-0 opacity-50">
            <div className="absolute left-[8%] top-[-4rem] h-60 w-60 rounded-full blur-3xl" style={{ background: `color-mix(in srgb, ${v.to} 55%, transparent)` }} />
            <div className="absolute right-[10%] bottom-[-4rem] h-60 w-60 rounded-full blur-3xl" style={{ background: `color-mix(in srgb, ${v.from} 65%, transparent)` }} />
          </div>
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)", backgroundSize: "24px 24px" }}
            aria-hidden
          />
          {v.char && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={v.char} alt="" aria-hidden className="pointer-events-none absolute bottom-0 left-2 hidden h-[94%] w-auto object-contain drop-shadow-2xl lg:block" />
          )}
          {v.box ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={v.box} alt="" aria-hidden className="pointer-events-none absolute bottom-10 right-4 hidden h-36 w-auto object-contain drop-shadow-2xl lg:block" />
          ) : v.giftbox ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={v.giftbox} alt="" aria-hidden className="pointer-events-none absolute bottom-8 right-6 hidden h-32 w-32 rounded-2xl object-cover shadow-xl ring-1 ring-white/20 lg:block" />
          ) : null}

          <div className="relative">
            <h2 className="text-center font-display text-3xl font-bold md:text-4xl" style={{ color: "#fff" }}>Why You&apos;ll Love It?</h2>
            <p className="mx-auto mt-3 max-w-md text-center text-white/70">
              A few little reasons the {v.name} box is impossible not to love. 💝
            </p>
            <ul className="mx-auto mt-6 grid max-w-xl gap-x-6 gap-y-3 text-left sm:grid-cols-2">
              {WHY.map(([, text]) => (
                <li key={text} className="flex items-start gap-3 text-white/90">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/15 text-white"><Icon.check width={13} height={13} /></span>
                  <span className="font-medium">{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------------- HOW IT WORKS ---------------- */}
      <section className="vv-container py-16">
        <div className="flex items-center justify-center gap-4">
          <span className="h-px w-12" style={{ background: `color-mix(in srgb, ${v.deep} 45%, transparent)` }} />
          <h2 className="font-display text-3xl font-bold text-ink sm:text-4xl">How It Works?</h2>
          <span className="h-px w-12" style={{ background: `color-mix(in srgb, ${v.deep} 45%, transparent)` }} />
        </div>
        <div className="mt-10 flex flex-col items-center justify-center gap-6 md:flex-row md:gap-5">
          {STEPS.map(([icon, title, text], i) => {
            const I = Icon[icon as keyof typeof Icon];
            return (
              <div key={title} className="flex items-center gap-5">
                <div className="flex items-center gap-3 text-left">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full" style={{ background: `color-mix(in srgb, ${v.deep} 12%, transparent)`, color: v.deep }}>
                    <I width={24} height={24} />
                  </span>
                  <div>
                    <h3 className="font-bold text-ink">{i + 1}. {title}</h3>
                    <p className="mt-0.5 max-w-[13rem] text-sm text-stone">{text}</p>
                  </div>
                </div>
                {i < STEPS.length - 1 && <span className="hidden text-2xl text-mute md:block">›</span>}
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------------- REVIEWS ---------------- */}
      <section className="border-y border-line surface-cream">
        <div className="vv-container py-16">
          <h2 className="flex items-center justify-center gap-2 text-center font-display text-3xl font-bold text-ink sm:text-4xl">
            Loved by 10,000+ Charmers <Icon.heart width={24} height={24} className="text-clay" />
          </h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-[14rem_1fr]">
            <div className="card flex flex-col items-center justify-center p-8 text-center">
              <div className="text-5xl font-bold text-ink">{RATING}<span className="text-2xl text-mute">/5</span></div>
              <div className="mt-2"><Stars rating={RATING} size={20} /></div>
              <div className="mt-2 text-sm text-stone">{REVIEW_COUNT} Verified Reviews</div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {reviewCards.map((r) => (
                <div key={r.id} className="card flex gap-3 p-4">
                  {r.photo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.photo} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 text-sm font-bold text-ink">
                      {r.name} <Icon.check width={13} height={13} className="text-clay" />
                    </div>
                    <div className="mt-0.5"><Stars rating={r.rating} size={13} /></div>
                    <p className="mt-1 text-xs leading-snug text-stone">“{r.text}”</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- FAQ + CTA ---------------- */}
      <section className="vv-container py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="font-display text-3xl font-bold text-ink">Frequently Asked Questions</h2>
            <div className="mt-6 divide-y divide-line border-y border-line">
              {FAQS.map(([q, a]) => (
                <details key={q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-ink">
                    {q}
                    <span className="text-xl text-stone transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2 text-sm text-stone">{a}</p>
                </details>
              ))}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[var(--radius-soft)] text-white shadow-[var(--shadow-lift)]" style={{ background: `linear-gradient(120deg, color-mix(in srgb, ${v.deep} 72%, #000), ${v.deep})` }}>
            <div className="grid sm:grid-cols-[1fr_1.15fr]">
              {v.giftbox && (
                <div className="relative h-52 sm:h-auto">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={v.giftbox} alt={`${v.name} gift box`} className="h-full w-full object-cover sm:absolute sm:inset-0" />
                </div>
              )}
              <div className="flex flex-col justify-center p-7 md:p-8">
                <h3 className="font-display text-2xl font-bold md:text-3xl" style={{ color: "#fff" }}>Ready for a Surprise? ✨</h3>
                <p className="mt-2 text-white/75">Pick your theme, unbox the magic, and add a little mystery to your jewellery collection.</p>
                <div className="mt-5">
                  <VibeBuy slug={v.slug} name={`${v.name} Mystery Box`} price={v.price} label="Get Your Mystery Box" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- OTHER VIBES ---------------- */}
      <section className="border-t border-line surface-cream">
        <div className="vv-container py-14">
          <h2 className="text-center text-2xl font-bold text-ink">Explore other vibes</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {others.map((o) => (
              <Link
                key={o.slug}
                href={`/vibe/${o.slug}`}
                className="lift group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-[var(--radius-soft)] p-4 text-white shadow-[var(--shadow-soft)]"
                style={{ background: `linear-gradient(150deg, ${o.from}, ${o.to})` }}
              >
                {o.img && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={o.img} alt={o.name} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/15" />
                <div className="relative">
                  <h3 className="font-display text-sm font-bold leading-tight drop-shadow">{o.name}</h3>
                  <span className="text-xs font-semibold text-white/90">from {inr(o.price)} →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
