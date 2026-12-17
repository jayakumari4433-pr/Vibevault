import "server-only";
import fs from "node:fs";
import path from "node:path";
import { supabaseAdmin, supabaseConfigured } from "./supabase/admin";
import type { UserReview } from "./reviews-types";

const FILE = path.join(process.cwd(), "data", "reviews.json");
const SETTINGS_KEY = "reviews";

/* Reviews are stored as a JSON array in the Supabase `settings` table (key =
 * "reviews") so they persist on serverless; falls back to a local file for
 * offline dev. Review images already live in Supabase Storage. */

async function readStore(): Promise<UserReview[]> {
  if (supabaseConfigured()) {
    try {
      const { data } = await supabaseAdmin()
        .from("settings")
        .select("value")
        .eq("key", SETTINGS_KEY)
        .maybeSingle();
      return (data?.value as UserReview[]) ?? [];
    } catch {
      return [];
    }
  }
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8")) as UserReview[];
  } catch {
    return [];
  }
}

async function writeStore(r: UserReview[]): Promise<void> {
  if (supabaseConfigured()) {
    const { error } = await supabaseAdmin()
      .from("settings")
      .upsert({ key: SETTINGS_KEY, value: r }, { onConflict: "key" });
    if (error) throw error;
    return;
  }
  try {
    const dir = path.dirname(FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(r, null, 2));
  } catch {
    /* read-only fs */
  }
}

export async function listReviews(): Promise<UserReview[]> {
  return readStore();
}

export async function listApprovedReviews(): Promise<UserReview[]> {
  return (await readStore()).filter((r) => r.status === "approved");
}

export async function reviewsForProduct(product: string): Promise<UserReview[]> {
  const p = product.trim().toLowerCase();
  return (await readStore()).filter(
    (r) => r.status === "approved" && (r.product ?? "").trim().toLowerCase() === p,
  );
}

/** Pure helper — average of an already-loaded list. */
export function averageRating(reviews: UserReview[]): number {
  if (!reviews.length) return 0;
  return Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10;
}

export async function addReview(
  r: Omit<UserReview, "id" | "status" | "createdAt">,
): Promise<UserReview> {
  const all = await readStore();
  const review: UserReview = {
    ...r,
    id: `rv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  all.unshift(review);
  await writeStore(all);
  return review;
}

export async function setReviewStatus(id: string, status: UserReview["status"]): Promise<void> {
  const all = await readStore();
  const r = all.find((x) => x.id === id);
  if (r) {
    r.status = status;
    await writeStore(all);
  }
}

export async function deleteReview(id: string): Promise<void> {
  const all = await readStore();
  await writeStore(all.filter((r) => r.id !== id));
}
