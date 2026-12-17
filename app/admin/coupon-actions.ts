"use server";

import { revalidatePath } from "next/cache";
import { isAdmin } from "./auth";
import { addCoupon, updateCoupon, deleteCoupon } from "@/lib/coupons";
import type { Coupon } from "@/lib/coupons-types";

async function guard() {
  if (!(await isAdmin())) throw new Error("Not authorized");
}
function refresh() {
  revalidatePath("/admin/coupons");
}

export async function addCouponAction(input: Omit<Coupon, "uses">) {
  await guard();
  if (input.code.trim()) await addCoupon(input);
  refresh();
}
export async function toggleCouponAction(code: string, active: boolean) {
  await guard();
  await updateCoupon(code, { active });
  refresh();
}
export async function editCouponAction(code: string, patch: Partial<Coupon>) {
  await guard();
  await updateCoupon(code, patch);
  refresh();
}
export async function deleteCouponAction(code: string) {
  await guard();
  await deleteCoupon(code);
  refresh();
}
