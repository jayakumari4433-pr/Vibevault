"use server";

import { revalidatePath } from "next/cache";
import { isAdmin } from "./auth";
import { setReviewStatus, deleteReview } from "@/lib/reviews-store";
import type { UserReview } from "@/lib/reviews-types";

async function guard() {
  if (!(await isAdmin())) throw new Error("Not authorized");
}
function refresh() {
  revalidatePath("/admin/reviews");
  revalidatePath("/"); // approved reviews show on the homepage
}

export async function setReviewStatusAction(id: string, status: UserReview["status"]) {
  await guard();
  await setReviewStatus(id, status);
  refresh();
}
export async function deleteReviewAction(id: string) {
  await guard();
  await deleteReview(id);
  refresh();
}
