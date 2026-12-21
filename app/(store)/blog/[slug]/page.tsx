import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost } from "@/lib/blog";
import { JsonLd, SITE_URL } from "@/components/JsonLd";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

const fmt = (d: string) => {
  try {
    return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  } catch {
    return "";
  }
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) return { title: "Journal" };
  return {
    title: p.title,
    description: p.excerpt || `${p.title} — from the Clue & Charm journal.`,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: {
      title: `${p.title} · Clue & Charm`,
      description: p.excerpt,
      url: `/blog/${p.slug}`,
      type: "article",
      images: p.cover ? [{ url: p.cover }] : undefined,
    },
  };
}

/** Light markdown: blank line = new paragraph; "## " = heading. */
function renderBody(body: string) {
  return body.split(/\n\s*\n/).map((block, i) => {
    const t = block.trim();
    if (!t) return null;
    if (t.startsWith("## ")) {
      return <h2 key={i} className="mt-8 font-display text-2xl font-bold text-ink">{t.slice(3)}</h2>;
    }
    if (t.startsWith("# ")) {
      return <h2 key={i} className="mt-8 font-display text-2xl font-bold text-ink">{t.slice(2)}</h2>;
    }
    return <p key={i} className="mt-4 leading-relaxed text-stone">{t}</p>;
  });
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p || !p.published) notFound();

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title,
    description: p.excerpt,
    image: p.cover ? [`${SITE_URL}${p.cover.startsWith("http") ? "" : ""}${p.cover}`] : undefined,
    datePublished: p.createdAt,
    author: { "@type": "Organization", name: "Clue & Charm" },
    publisher: { "@type": "Organization", name: "Clue & Charm", logo: { "@type": "ImageObject", url: `${SITE_URL}/brand/logo-emblem.png` } },
    mainEntityOfPage: `${SITE_URL}/blog/${p.slug}`,
  };

  return (
    <article className="vv-container py-12 sm:py-16">
      <JsonLd data={[articleLd]} />
      <div className="mx-auto max-w-3xl">
        <nav className="text-sm text-mute">
          <Link href="/blog" className="hover:text-ink">Journal</Link>
          <span className="mx-2">/</span>
          <span className="text-stone">{p.title}</span>
        </nav>

        <span className="eyebrow mt-6 block">{fmt(p.createdAt)}</span>
        <h1 className="mt-2 font-display text-4xl font-bold leading-tight text-ink sm:text-5xl">{p.title}</h1>
        {p.excerpt && <p className="mt-4 text-lg leading-relaxed text-stone">{p.excerpt}</p>}

        {p.cover && (
          <div className="mt-8 overflow-hidden rounded-[var(--radius-soft)] border border-line shadow-[var(--shadow-soft)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.cover} alt={p.title} className="aspect-[16/9] w-full object-cover" />
          </div>
        )}

        <div className="mt-8 text-lg">{renderBody(p.body)}</div>

        <div className="mt-12 border-t border-line pt-8">
          <Link href="/blog" className="btn btn-ghost">
            <Icon.arrow width={16} height={16} className="rotate-180" /> Back to the journal
          </Link>
        </div>
      </div>
    </article>
  );
}
