import type { Metadata } from "next";
import Link from "next/link";
import { listPublished } from "@/lib/blog";
import { PageHero } from "@/components/PageHero";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Journal",
  description: "Stories, styling tips and little peeks behind the Clue & Charm mystery boxes.",
  alternates: { canonical: "/blog" },
};

const fmt = (d: string) => {
  try {
    return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return "";
  }
};

export default async function BlogPage() {
  const posts = await listPublished();

  return (
    <div className="overflow-hidden">
      <PageHero
        dark={false}
        image="/images/hero.jpg"
        eyebrow="the journal"
        title={<>Stories from the <span className="text-gradient">vault</span></>}
        subtitle="Styling tips, behind-the-scenes peeks, and a little magic from the Clue & Charm world."
      />

      <div className="vv-container py-14">
        {posts.length === 0 ? (
          <div className="mx-auto max-w-md rounded-[var(--radius-soft)] border border-dashed border-line p-12 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-cream text-clay">
              <Icon.sparkle width={26} height={26} />
            </span>
            <h2 className="mt-4 text-xl font-bold text-ink">No stories yet</h2>
            <p className="mt-2 text-stone">Our first journal entry is on its way — check back soon. ✨</p>
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <Link key={p.id} href={`/blog/${p.slug}`} className="card lift group flex flex-col overflow-hidden">
                <div className="relative aspect-[16/10] overflow-hidden bg-cream">
                  {p.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.cover} alt={p.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <span className="grid h-full w-full place-items-center text-clay"><Icon.sparkle width={30} height={30} /></span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="text-xs font-medium uppercase tracking-wide text-mute">{fmt(p.createdAt)}</div>
                  <h2 className="mt-1.5 font-display text-lg font-bold leading-snug text-ink group-hover:text-clay">{p.title}</h2>
                  {p.excerpt && <p className="mt-2 flex-1 text-sm leading-relaxed text-stone">{p.excerpt}</p>}
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-clay">
                    Read more <Icon.arrow width={15} height={15} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
