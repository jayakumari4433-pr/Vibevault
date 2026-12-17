import type { Metadata } from "next";
import Link from "next/link";
import { readCatalog } from "@/lib/catalog";
import { CatalogGrid } from "@/components/CatalogGrid";
import { VIBE_BOXES } from "@/components/VibeBoxes";
import { inr } from "@/lib/format";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search",
  description: "Search Clue & Charm boxes.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const catalog = await readCatalog();

  const ql = query.toLowerCase();
  const results = query
    ? catalog.products.filter(
        (p) =>
          p.active &&
          (p.name.toLowerCase().includes(ql) || (p.blurb ?? "").toLowerCase().includes(ql)),
      )
    : [];

  // themed vibe boxes matching the query
  const vibeResults = query
    ? VIBE_BOXES.filter((v) =>
        [`${v.name} Mystery Box`, v.name, v.slug, v.desc, v.tagline, ...(v.items ?? [])]
          .join(" ")
          .toLowerCase()
          .includes(ql),
      )
    : [];

  const totalCount = results.length + vibeResults.length;
  const categories = catalog.categories;

  return (
    <div className="vv-container py-10">
      {/* compact search bar */}
      <form action="/search" method="get" className="flex max-w-xl gap-2">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mute">
            <Icon.search width={18} height={18} />
          </span>
          <input
            name="q"
            defaultValue={query}
            placeholder="Search boxes…"
            className="field"
            style={{ paddingLeft: "2.75rem" }}
            autoFocus
          />
        </div>
        <button type="submit" className="btn btn-accent shrink-0 px-6">Search</button>
      </form>

      {query ? (
        <div className="mt-8">
          <p className="text-sm text-stone">
            {totalCount} result{totalCount === 1 ? "" : "s"} for{" "}
            <span className="font-semibold text-ink">“{query}”</span>
          </p>

          {/* themed boxes */}
          {vibeResults.length > 0 && (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {vibeResults.map((v) => (
                <Link
                  key={v.slug}
                  href={`/vibe/${v.slug}`}
                  className="card lift group flex flex-col overflow-hidden"
                >
                  <div className="relative aspect-[5/4] overflow-hidden bg-cream">
                    {v.img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={v.img} alt={v.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : null}
                    <span className="absolute bottom-3 right-3 rounded-full bg-paper/90 px-3 py-1 text-sm font-bold text-ink shadow-sm">{inr(v.price)}</span>
                  </div>
                  <div className="p-5">
                    <div className="font-display text-lg font-bold text-ink group-hover:text-clay">{v.name} Mystery Box</div>
                    <p className="mt-1 text-sm text-stone">{v.tagline}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* catalog products */}
          {results.length > 0 && (
            <div className="mt-6">
              <CatalogGrid products={results} />
            </div>
          )}

          {totalCount === 0 && (
            <div className="mt-6 rounded-[var(--radius-soft)] border border-dashed border-line p-10 text-center">
              <p className="text-stone">No boxes matched that. Try another word, or browse a category:</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {categories.map((c) => (
                  <Link key={c.id} href={`/category/${c.slug}`} className="chip chip-accent">{c.name}</Link>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-8">
          <p className="text-sm text-stone">Browse a category:</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link key={c.id} href={`/category/${c.slug}`} className="chip chip-accent">{c.name}</Link>
            ))}
            <Link href="/products" className="chip">All products</Link>
          </div>
        </div>
      )}
    </div>
  );
}
