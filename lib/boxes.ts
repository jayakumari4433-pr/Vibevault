import "server-only";
import fs from "node:fs";
import path from "node:path";
import { supabaseAdmin, supabaseConfigured } from "./supabase/admin";
import { VIBE_BOXES, type VibeBox } from "@/components/VibeBoxes";

export type BoxStatus = "visible" | "hidden" | "trashed";
export type Box = VibeBox & { status: BoxStatus };

const KEY = "boxes";
const FILE = path.join(process.cwd(), "data", "boxes.json");

/* The themed mystery boxes are the products. They're stored as a JSON array in
 * the Supabase `settings` table (key "boxes"), seeded once from VIBE_BOXES, and
 * fully editable from the admin. Falls back to a local file for offline dev. */

function seed(): Box[] {
  return VIBE_BOXES.map((v) => ({ ...v, status: "visible" as BoxStatus }));
}

async function readStore(): Promise<Box[] | null> {
  if (supabaseConfigured()) {
    try {
      const { data } = await supabaseAdmin().from("settings").select("value").eq("key", KEY).maybeSingle();
      return (data?.value as Box[]) ?? null;
    } catch {
      return null;
    }
  }
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8")) as Box[];
  } catch {
    return null;
  }
}

async function writeStore(boxes: Box[]): Promise<void> {
  if (supabaseConfigured()) {
    const { error } = await supabaseAdmin().from("settings").upsert({ key: KEY, value: boxes }, { onConflict: "key" });
    if (error) throw error;
    return;
  }
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(boxes, null, 2));
  } catch {
    /* read-only fs */
  }
}

export async function getAllBoxes(): Promise<Box[]> {
  const stored = await readStore();
  if (stored) return stored;
  const s = seed();
  await writeStore(s).catch(() => {});
  return s;
}

/** Storefront: live boxes only. */
export async function getVisibleBoxes(): Promise<Box[]> {
  return (await getAllBoxes()).filter((b) => b.status === "visible");
}

/** Admin: every box (including hidden & trashed; permanently-deleted ones are gone). */
export async function getManagedBoxes(): Promise<Box[]> {
  return getAllBoxes();
}

export async function getBox(slug: string): Promise<Box | undefined> {
  return (await getAllBoxes()).find((b) => b.slug === slug);
}

export async function isBoxVisible(slug: string): Promise<boolean> {
  return (await getBox(slug))?.status === "visible";
}

function slugify(s: string): string {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "box";
}

export interface BoxInput {
  name: string;
  price: number;
  emoji?: string;
  tagline?: string;
  desc?: string;
  items?: string[];
  img?: string;
  from?: string;
  to?: string;
  deep?: string;
}

export async function createBox(input: BoxInput): Promise<string> {
  const boxes = await getAllBoxes();
  let slug = slugify(input.name);
  if (boxes.some((b) => b.slug === slug)) slug = `${slug}-${Math.random().toString(36).slice(2, 5)}`;
  const box: Box = {
    slug,
    name: input.name.trim(),
    emoji: input.emoji || "✨",
    desc: input.desc || "",
    tagline: input.tagline || "",
    items: input.items ?? [],
    price: Math.max(0, Math.round(input.price) || 0),
    from: input.from || "#7d1a35",
    to: input.to || "#bf912f",
    deep: input.deep || "#5f1127",
    img: input.img || undefined,
    gallery: input.img ? [input.img] : undefined,
    inside: input.img || undefined,
    status: "visible",
  };
  boxes.push(box);
  await writeStore(boxes);
  return slug;
}

export async function updateBox(slug: string, patch: Partial<Box>): Promise<void> {
  const boxes = await getAllBoxes();
  const b = boxes.find((x) => x.slug === slug);
  if (!b) return;
  Object.assign(b, patch);
  // keep gallery/inside in sync with a changed hero image if they mirrored it
  if (patch.img) {
    b.gallery = [patch.img];
    b.inside = patch.img;
  }
  await writeStore(boxes);
}

export async function setBoxStatus(slug: string, status: BoxStatus): Promise<void> {
  const boxes = await getAllBoxes();
  const b = boxes.find((x) => x.slug === slug);
  if (b) {
    b.status = status;
    await writeStore(boxes);
  }
}

export async function deleteBoxPermanent(slug: string): Promise<void> {
  const boxes = (await getAllBoxes()).filter((b) => b.slug !== slug);
  await writeStore(boxes);
}
