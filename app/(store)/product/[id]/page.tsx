import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { readCatalog } from "@/lib/catalog";
import { reviewsForProduct, averageRating } from "@/lib/reviews-store";
import { inr } from "@/lib/format";
import { ProductBuy } from "@/components/ProductBuy";
import { ReviewGate } from "@/components/ReviewGate";
import { UserReviewCard } from "@/components/UserReviewCard";
import { Stars } from "@/components/Stars";
import { Icon } from "@/components/icons";
import { JsonLd, SITE_URL } from "@/components/JsonLd";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = (await readCatalog()).products.find((x) => x.id === id);
  if (!p) return { title: "Product" };
  const desc = p.blurb?.trim() || `${p.name} — a hand-packed Clue & Charm surprise. Secure checkout, UPI, Card & COD.`;
  return {
    title: p.name,
    description: desc,
    alternates: { canonical: `/product/${p.id}` },
    openGraph: {
      title: `${p.name} · Clue & Charm`,
      description: desc,
      url: `/product/${p.id}`,
      type: "website",
      images: p.image ? [{ url: p.image }] : undefined,
    },
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const catalog = await readCatalog();
  const product = catalog.products.find((p) => p.id === id);
  if (!product) notFound();

  const category = catalog.categories.find((c) => c.id === product.categoryId);
  const reviews = await reviewsForProduct(product.name);
  const avg = averageRating(reviews);

  // Full description — use the product's own if set, else friendly mystery-box copy.
  const description =
    product.description?.trim() ||
    `The ${product.name} is a hand-packed jewellery surprise, curated by a real person here in India. You won't see the exact pieces before it lands — that's the whole charm. Every box is put together to feel thoughtful and wearable, never random.`;

  const INSIDE: [string, string][] = [
    ["box", "5–7 hand-picked jewellery pieces — rings, pendants, earrings & more"],
    ["sparkle", "Skin-friendly, anti-tarnish finishes made to be worn every day"],
    ["heart", "A little note slip tucked in, so it feels personal"],
    ["truck", "Gift-ready packaging · free shipping over ₹249 · COD available"],
  ];

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.image ? [`${SITE_URL}${product.image}`] : undefined,
    description: product.blurb?.trim() || `${product.name} — a hand-packed Clue & Charm surprise.`,
    brand: { "@type": "Brand", name: "Clue & Charm" },
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/product/${product.id}`,
    },
    ...(reviews.length > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: avg,
            reviewCount: reviews.length,
          },
          review: reviews.slice(0, 5).map((r) => ({
            "@type": "Review",
            reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
            author: { "@type": "Person", name: r.name },
            reviewBody: r.text,
          })),
        }
      : {}),
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Shop", item: `${SITE_URL}/products` },
      ...(category
        ? [{ "@type": "ListItem", position: 2, name: category.name, item: `${SITE_URL}/category/${category.slug}` }]
        : []),
      {
        "@type": "ListItem",
        position: category ? 3 : 2,
        name: product.name,
        item: `${SITE_URL}/product/${product.id}`,
      },
    ],
  };

  return (
    <div className="vv-container py-12">
      <JsonLd data={[productLd, breadcrumbLd]} />
      <nav className="text-sm text-mute">
        <Link href="/products" className="hover:text-ink">Shop</Link>
        {category && (<><span className="mx-2">/</span><Link href={`/category/${category.slug}`} className="hover:text-ink">{category.name}</Link></>)}
        <span className="mx-2">/</span>
        <span className="text-stone">{product.name}</span>
      </nav>

      {/* product */}
      <div id="top" className="mt-6 grid scroll-mt-24 gap-10 lg:grid-cols-2">
        <div className="overflow-hidden rounded-[var(--radius-soft)] border border-line">
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image} alt={product.name} className="aspect-square w-full object-cover" />
          ) : <div className="aspect-square bg-cream" />}
        </div>

        <div>
          {category && <span className="chip">{category.name}</span>}
          <h1 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">{product.name}</h1>

          {reviews.length > 0 ? (
            <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm text-stone hover:text-ink">
              <Stars rating={avg} /> <span className="font-semibold text-ink">{avg}</span> · {reviews.length} review{reviews.length === 1 ? "" : "s"}
            </a>
          ) : (
            <p className="mt-3 text-sm text-mute">No reviews yet — be the first.</p>
          )}

          <div className="mt-4 text-3xl font-bold text-ink">{inr(product.price)}</div>
          {product.blurb && <p className="mt-3 text-stone">{product.blurb}</p>}

          <div className="mt-6">
            <ProductBuy product={product} />
          </div>
          <p className="mt-3 flex items-center gap-2 text-sm text-stone">
            <Icon.lock width={15} height={15} className="text-clay" /> Secure checkout · UPI · Card · COD
          </p>
        </div>
      </div>

      {/* about / description */}
      <section className="mt-16 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <span className="eyebrow block">about this box</span>
          <h2 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">What makes it special</h2>
          <div className="mx-0 mt-4 h-px w-20 bg-gradient-to-r from-gold/60 to-transparent" />
          <p className="mt-5 leading-relaxed text-stone">{description}</p>
          <p className="mt-3 leading-relaxed text-stone">
            Leave a little note about your style and colours at checkout, and a real person packs it
            by hand — so the surprise feels picked for you, not pulled off a shelf.
          </p>
        </div>

        <div className="card p-6 md:p-7">
          <h3 className="font-display text-lg font-bold text-ink">What&apos;s inside</h3>
          <ul className="mt-5 space-y-4">
            {INSIDE.map(([icon, text]) => {
              const I = Icon[icon as keyof typeof Icon];
              return (
                <li key={text} className="flex gap-3">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-cream text-clay ring-1 ring-gold/30">
                    <I width={16} height={16} />
                  </span>
                  <span className="text-sm leading-relaxed text-stone">{text}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* reviews section */}
      <section id="reviews" className="mt-16 scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-ink">Reviews</h2>
          {reviews.length > 0 && (
            <div className="flex items-center gap-2 text-sm text-stone">
              <Stars rating={avg} /> <span className="font-semibold text-ink">{avg} / 5</span> · {reviews.length} review{reviews.length === 1 ? "" : "s"}
            </div>
          )}
        </div>

        {reviews.length > 0 ? (
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {reviews.map((r) => <UserReviewCard key={r.id} review={r} />)}
          </div>
        ) : (
          <p className="mt-4 text-stone">No reviews yet — real reviews from verified buyers will show up here.</p>
        )}

        {/* write a review — buyers only */}
        <div className="mt-10 max-w-2xl">
          <ReviewGate product={product.name} />
        </div>
      </section>
    </div>
  );
}
