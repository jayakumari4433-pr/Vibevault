"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "./icons";
import { inr } from "@/lib/format";

type Hit = { id: string; name: string; price: number; image: string | null };

export function SearchBox() {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 1) {
      setHits([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(term)}`)
        .then((r) => r.json())
        .then((d) => {
          setHits(d.results ?? []);
          setOpen(true);
        })
        .catch(() => setHits([]))
        .finally(() => setLoading(false));
    }, 180);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  function goAll() {
    const term = q.trim();
    if (!term) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(term)}`);
  }

  const term = q.trim();

  return (
    <div ref={ref} className="relative hidden lg:block">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          goAll();
        }}
      >
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mute">
          <Icon.search width={16} height={16} />
        </span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => term && setOpen(true)}
          placeholder="Search…"
          aria-label="Search boxes"
          className="h-9 w-40 rounded-full border border-line bg-paper pl-9 pr-3 text-sm text-ink outline-none transition-all placeholder:text-mute focus:w-56 focus:border-clay"
        />
      </form>

      {open && term && (
        <div className="absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-2xl border border-line bg-paper shadow-[var(--shadow-lift)]">
          {hits.length > 0 ? (
            <>
              {hits.map((h) => (
                <Link
                  key={h.id}
                  href={`/product/${h.id}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 transition-colors hover:bg-cream"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-cream text-mute">
                    {h.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={h.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <Icon.box width={18} height={18} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">{h.name}</span>
                    <span className="text-xs text-stone">{inr(h.price)}</span>
                  </span>
                </Link>
              ))}
              <button
                type="button"
                onClick={goAll}
                className="block w-full border-t border-line px-3 py-2.5 text-left text-xs font-semibold text-clay transition-colors hover:bg-cream"
              >
                See all results for “{term}” →
              </button>
            </>
          ) : (
            <div className="px-4 py-5 text-center text-sm text-stone">
              {loading ? "Searching…" : `No boxes match “${term}”.`}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
