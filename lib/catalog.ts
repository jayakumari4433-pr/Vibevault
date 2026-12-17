import "server-only";
import fs from "node:fs";
import path from "node:path";
import { supabaseAdmin, supabaseConfigured } from "./supabase/admin";
import type { Catalog, Category, CatalogProduct } from "./catalog-types";

const FILE = path.join(process.cwd(), "data", "catalog.json");
const SETTINGS_KEY = "catalog";

const SEED: Catalog = {
  categories: [
    {
      id: "mystery",
      name: "Mystery Box",
      slug: "mystery",
      blurb: "Sealed surprises, matched to your note.",
      subcategories: [
        { id: "classic", name: "Classic Mystery Box" },
        { id: "fairy", name: "Fairy Mystery Box" },
      ],
    },
    {
      id: "jewellery",
      name: "Jewellery Boxes",
      slug: "jewellery",
      blurb: "Boxes of jewellery for every moment.",
      subcategories: [
        { id: "everyday", name: "Everyday" },
        { id: "gifting", name: "Gifting" },
        { id: "wedding", name: "Wedding" },
      ],
    },
  ],
  products: [
    { id: "m-mini", name: "Mini Mystery Box", price: 149, categoryId: "mystery", subcategoryId: "classic", image: "/images/jewellery.jpg", blurb: "A sweet little taster.", active: true },
    { id: "m-classic", name: "Classic Mystery Box", price: 249, categoryId: "mystery", subcategoryId: "classic", image: "/images/jewellery.jpg", blurb: "Our most-loved surprise.", active: true },
    { id: "m-grand", name: "Grand Mystery Box", price: 399, categoryId: "mystery", subcategoryId: "classic", image: "/images/jewellery-extra.jpg", blurb: "A generous surprise.", active: true },
    { id: "m-fairy", name: "Fairy Mystery Box", price: 599, categoryId: "mystery", subcategoryId: "fairy", image: "/images/pendant.jpg", blurb: "Dreamy, delicate pieces.", active: true },
    { id: "m-fairy-deluxe", name: "Fairy Deluxe Box", price: 999, categoryId: "mystery", subcategoryId: "fairy", image: "/images/pendant.jpg", blurb: "The full fairytale.", active: true },
    { id: "j-everyday", name: "Everyday Jewellery Box", price: 899, categoryId: "jewellery", subcategoryId: "everyday", image: "/images/ring.jpg", blurb: "Dainty pieces for daily wear.", active: true },
    { id: "j-gifting", name: "Gifting Jewellery Box", price: 1299, categoryId: "jewellery", subcategoryId: "gifting", image: "/images/customize.jpg", blurb: "Wrapped and ready to gift.", active: true },
    { id: "j-wedding", name: "Wedding Jewellery Box", price: 1999, categoryId: "jewellery", subcategoryId: "wedding", image: "/images/jewellery-extra.jpg", blurb: "Statement pieces for the big day.", active: true },
    { id: "j-bridal", name: "Bridal Luxe Box", price: 4999, categoryId: "jewellery", subcategoryId: "wedding", image: "/images/jewellery.jpg", blurb: "Our grandest bridal collection.", active: true },
  ],
};

/* ------------------------------------------------------------------ *
 * Storage: the whole catalog lives as one JSON row in the Supabase
 * `settings` table (key = "catalog") so admin edits persist on
 * serverless hosting. Without Supabase (pure local dev) it falls back
 * to data/catalog.json. Both paths return the same Catalog shape.
 * ------------------------------------------------------------------ */

async function readFromStore(): Promise<Catalog | null> {
  if (supabaseConfigured()) {
    try {
      const { data } = await supabaseAdmin()
        .from("settings")
        .select("value")
        .eq("key", SETTINGS_KEY)
        .maybeSingle();
      return (data?.value as Catalog) ?? null;
    } catch {
      return null;
    }
  }
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8")) as Catalog;
  } catch {
    return null;
  }
}

async function writeToStore(c: Catalog): Promise<void> {
  if (supabaseConfigured()) {
    const { error } = await supabaseAdmin()
      .from("settings")
      .upsert({ key: SETTINGS_KEY, value: c }, { onConflict: "key" });
    if (error) throw error;
    return;
  }
  try {
    const dir = path.dirname(FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(c, null, 2));
  } catch {
    /* read-only fs — nothing to persist to */
  }
}

export async function readCatalog(): Promise<Catalog> {
  const stored = await readFromStore();
  if (stored) return stored;
  // first run — seed the store so future admin edits have a base to persist to
  await writeToStore(SEED).catch(() => {});
  return SEED;
}

function slugify(s: string): string {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "item";
}
function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

// ---------- Categories ----------
export async function addCategory(name: string, blurb?: string): Promise<void> {
  const c = await readCatalog();
  const slug = slugify(name);
  const id = c.categories.some((x) => x.id === slug) ? uid(slug) : slug;
  c.categories.push({ id, name: name.trim(), slug: id, blurb: blurb?.trim() || undefined, subcategories: [] });
  await writeToStore(c);
}
export async function renameCategory(id: string, name: string, blurb?: string): Promise<void> {
  const c = await readCatalog();
  const cat = c.categories.find((x) => x.id === id);
  if (cat) {
    cat.name = name.trim();
    if (blurb !== undefined) cat.blurb = blurb.trim() || undefined;
    await writeToStore(c);
  }
}
export async function deleteCategory(id: string): Promise<void> {
  const c = await readCatalog();
  c.categories = c.categories.filter((x) => x.id !== id);
  c.products = c.products.filter((p) => p.categoryId !== id);
  await writeToStore(c);
}

// ---------- Subcategories ----------
export async function addSubcategory(categoryId: string, name: string): Promise<void> {
  const c = await readCatalog();
  const cat = c.categories.find((x) => x.id === categoryId);
  if (cat) {
    const id = uid(slugify(name));
    cat.subcategories.push({ id, name: name.trim() });
    await writeToStore(c);
  }
}
export async function deleteSubcategory(categoryId: string, subId: string): Promise<void> {
  const c = await readCatalog();
  const cat = c.categories.find((x) => x.id === categoryId);
  if (cat) {
    cat.subcategories = cat.subcategories.filter((s) => s.id !== subId);
    c.products.forEach((p) => {
      if (p.categoryId === categoryId && p.subcategoryId === subId) p.subcategoryId = undefined;
    });
    await writeToStore(c);
  }
}

// ---------- Products ----------
export async function addProduct(input: Omit<CatalogProduct, "id" | "active"> & { active?: boolean }): Promise<void> {
  const c = await readCatalog();
  c.products.push({ ...input, id: uid("p"), active: input.active ?? true });
  await writeToStore(c);
}
export async function updateProduct(id: string, patch: Partial<CatalogProduct>): Promise<void> {
  const c = await readCatalog();
  const p = c.products.find((x) => x.id === id);
  if (p) {
    Object.assign(p, patch);
    await writeToStore(c);
  }
}
export async function deleteProduct(id: string): Promise<void> {
  const c = await readCatalog();
  c.products = c.products.filter((p) => p.id !== id);
  await writeToStore(c);
}

// ---------- Reads ----------
export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  return (await readCatalog()).categories.find((c) => c.slug === slug || c.id === slug);
}
export async function productsIn(categoryId: string): Promise<CatalogProduct[]> {
  return (await readCatalog()).products.filter((p) => p.categoryId === categoryId && p.active);
}
