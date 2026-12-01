import type { Metadata } from "next";
import Link from "next/link";
import { readCatalog } from "@/lib/catalog";
import { CatalogGrid } from "@/components/CatalogGrid";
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
  const catalog = readCatalog();

  const results = query
    ? catalog.products.filter(
        (p) =>
          p.active &&
          (p.name.toLowerCase().includes(query.toLowerCase()) ||
            (p.blurb ?? "").toLowerCase().includes(query.toLowerCase())),
      )
    : [];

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
            {results.length} result{results.length === 1 ? "" : "s"} for{" "}
            <span className="font-semibold text-ink">“{query}”</span>
          </p>
          {results.length > 0 ? (
            <div className="mt-6">
              <CatalogGrid products={results} />
            </div>
          ) : (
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
