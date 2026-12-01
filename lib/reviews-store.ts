import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { UserReview } from "./reviews-types";

const FILE = path.join(process.cwd(), "data", "reviews.json");

function ensure(): void {
  try {
    const dir = path.dirname(FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, "[]");
  } catch {
    /* read-only fs */
  }
}

export function listReviews(): UserReview[] {
  ensure();
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8")) as UserReview[];
  } catch {
    return [];
  }
}

function write(r: UserReview[]): void {
  fs.writeFileSync(FILE, JSON.stringify(r, null, 2));
}

export function listApprovedReviews(): UserReview[] {
  return listReviews().filter((r) => r.status === "approved");
}

export function reviewsForProduct(product: string): UserReview[] {
  const p = product.trim().toLowerCase();
  return listReviews().filter((r) => r.status === "approved" && (r.product ?? "").trim().toLowerCase() === p);
}

export function averageRating(reviews: UserReview[]): number {
  if (!reviews.length) return 0;
  return Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10;
}

export function addReview(r: Omit<UserReview, "id" | "status" | "createdAt">): UserReview {
  const all = listReviews();
  const review: UserReview = {
    ...r,
    id: `rv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  all.unshift(review);
  write(all);
  return review;
}

export function setReviewStatus(id: string, status: UserReview["status"]): void {
  const all = listReviews();
  const r = all.find((x) => x.id === id);
  if (r) {
    r.status = status;
    write(all);
  }
}

export function deleteReview(id: string): void {
  write(listReviews().filter((r) => r.id !== id));
}
