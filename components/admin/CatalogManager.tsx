"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { inr } from "@/lib/format";
import { Icon } from "@/components/icons";
import type { Catalog } from "@/lib/catalog-types";
import {
  addCategoryAction,
  deleteCategoryAction,
  addSubcategoryAction,
  deleteSubcategoryAction,
  addProductAction,
  updateProductAction,
  deleteProductAction,
} from "@/app/admin/catalog-actions";

/** Upload an image to /public/uploads/catalog and return its URL (or null). */
async function uploadImage(file: File): Promise<string | null> {
  const fd = new FormData();
  fd.append("file", file);
  try {
    const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const d = await r.json();
    return d.ok ? (d.url as string) : null;
  } catch {
    return null;
  }
}

/** Image field with a live preview + an Upload button (and a path input). */
function ImageField({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <div className="sm:col-span-2">
      <div className="flex items-center gap-3">
        <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-paper text-mute">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <Icon.image width={20} height={20} />
          )}
        </div>
        <div className="flex-1">
          <label className="btn btn-ghost h-9 cursor-pointer text-xs">
            {busy ? "Uploading…" : "Upload image"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                setErr("");
                setBusy(true);
                const url = await uploadImage(f);
                setBusy(false);
                if (url) onChange(url);
                else setErr("Upload failed — try a smaller image.");
              }}
            />
          </label>
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="…or paste a path e.g. /images/ring.jpg"
            className="field mt-2 text-sm"
          />
          {err && <p className="mt-1 text-xs text-clay">{err}</p>}
        </div>
      </div>
    </div>
  );
}

export function CatalogManager({ catalog }: { catalog: Catalog }) {
  const router = useRouter();
  const [, start] = useTransition();
  const run = (fn: () => Promise<void>) => start(async () => { await fn(); router.refresh(); });

  const [newCat, setNewCat] = useState("");

  return (
    <div className="space-y-6">
      {/* add category */}
      <div className="card p-5">
        <h2 className="text-lg font-bold text-ink">Add a category</h2>
        <p className="mt-1 text-sm text-stone">e.g. Mystery Box, Jewellery Boxes, Rings…</p>
        <div className="mt-3 flex gap-2">
          <input
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
            placeholder="Category name"
            className="field"
          />
          <button
            onClick={() => { if (newCat.trim()) { run(() => addCategoryAction(newCat, "")); setNewCat(""); } }}
            className="btn btn-accent shrink-0 px-5"
          >
            Add
          </button>
        </div>
      </div>

      {catalog.categories.map((cat) => (
        <CategoryBlock key={cat.id} cat={cat} catalog={catalog} run={run} />
      ))}

      {catalog.categories.length === 0 && (
        <p className="text-sm text-mute">No categories yet — add your first above.</p>
      )}
    </div>
  );
}

function CategoryBlock({
  cat,
  catalog,
  run,
}: {
  cat: Catalog["categories"][number];
  catalog: Catalog;
  run: (fn: () => Promise<void>) => void;
}) {
  const products = catalog.products.filter((p) => p.categoryId === cat.id);
  const [newSub, setNewSub] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  // new product form state
  const [p, setP] = useState({ name: "", price: "", subcategoryId: "", image: "", blurb: "" });

  function submitProduct() {
    if (!p.name.trim()) return;
    run(() =>
      addProductAction({
        name: p.name,
        price: Number(p.price) || 0,
        categoryId: cat.id,
        subcategoryId: p.subcategoryId || undefined,
        image: p.image,
        blurb: p.blurb,
      }),
    );
    setP({ name: "", price: "", subcategoryId: "", image: "", blurb: "" });
    setShowAdd(false);
  }

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-ink">{cat.name}</h3>
          <p className="text-xs text-mute">/category/{cat.slug} · {products.length} product{products.length === 1 ? "" : "s"}</p>
        </div>
        <button
          onClick={() => { if (confirm(`Delete category "${cat.name}" and all its products?`)) run(() => deleteCategoryAction(cat.id)); }}
          className="text-mute hover:text-clay"
          aria-label="Delete category"
        >
          <Icon.trash width={18} height={18} />
        </button>
      </div>

      {/* subcategories */}
      <div className="mt-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-mute">Subcategories</div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {cat.subcategories.map((s) => (
            <span key={s.id} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream px-3 py-1 text-sm text-ink">
              {s.name}
              <button onClick={() => run(() => deleteSubcategoryAction(cat.id, s.id))} className="text-mute hover:text-clay" aria-label={`Remove ${s.name}`}>
                <Icon.close width={13} height={13} />
              </button>
            </span>
          ))}
          <span className="inline-flex items-center gap-1">
            <input
              value={newSub}
              onChange={(e) => setNewSub(e.target.value)}
              placeholder="+ subcategory"
              className="field h-8 w-40 py-1 text-sm"
            />
            <button
              onClick={() => { if (newSub.trim()) { run(() => addSubcategoryAction(cat.id, newSub)); setNewSub(""); } }}
              className="btn btn-ghost h-8 px-3 text-xs"
            >
              Add
            </button>
          </span>
        </div>
      </div>

      {/* products */}
      <div className="mt-5">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold uppercase tracking-wide text-mute">Products</div>
          <button onClick={() => setShowAdd((v) => !v)} className="text-sm font-medium text-clay hover:underline">
            {showAdd ? "Cancel" : "+ Add product"}
          </button>
        </div>

        {showAdd && (
          <div className="mt-3 grid gap-2 rounded-xl border border-line bg-cream p-4 sm:grid-cols-2">
            <input value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} placeholder="Product name" className="field sm:col-span-2" />
            <input value={p.price} onChange={(e) => setP({ ...p, price: e.target.value })} placeholder="Price (₹)" inputMode="numeric" className="field" />
            <select value={p.subcategoryId} onChange={(e) => setP({ ...p, subcategoryId: e.target.value })} className="field">
              <option value="">No subcategory</option>
              {cat.subcategories.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <ImageField value={p.image} onChange={(url) => setP({ ...p, image: url })} />
            <input value={p.blurb} onChange={(e) => setP({ ...p, blurb: e.target.value })} placeholder="Short description" className="field sm:col-span-2" />
            <button onClick={submitProduct} className="btn btn-accent sm:col-span-2">Save product</button>
          </div>
        )}

        <div className="mt-3 space-y-2">
          {products.map((pr) => {
            const sub = cat.subcategories.find((s) => s.id === pr.subcategoryId);
            return (
              <div key={pr.id} className="flex items-center gap-3 rounded-xl border border-line bg-paper p-3">
                <label className="group relative h-12 w-12 shrink-0 cursor-pointer overflow-hidden rounded-lg bg-cream" title="Change image">
                  {pr.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={pr.image} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="grid h-full w-full place-items-center text-mute"><Icon.image width={18} height={18} /></span>
                  )}
                  <span className="absolute inset-0 grid place-items-center bg-ink/55 text-white opacity-0 transition-opacity group-hover:opacity-100">
                    <Icon.image width={16} height={16} />
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (!f) return;
                      const url = await uploadImage(f);
                      if (url) run(() => updateProductAction(pr.id, { image: url }));
                    }}
                  />
                </label>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold text-ink">{pr.name}</div>
                  <div className="text-xs text-stone">{sub ? `${sub.name} · ` : ""}{inr(pr.price)}</div>
                </div>
                <button onClick={() => run(() => deleteProductAction(pr.id))} className="text-mute hover:text-clay" aria-label="Delete product">
                  <Icon.trash width={16} height={16} />
                </button>
              </div>
            );
          })}
          {products.length === 0 && <p className="text-sm text-mute">No products yet.</p>}
        </div>
      </div>
    </div>
  );
}
