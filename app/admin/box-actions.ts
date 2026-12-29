"use server";

import { revalidatePath } from "next/cache";
import { isAdmin } from "./auth";
import { setBoxStatus, deleteBoxPermanent, createBox, updateBox, type Box, type BoxInput } from "@/lib/boxes";

async function guard() {
  if (!(await isAdmin())) throw new Error("Not authorized");
}

function refresh(slug?: string) {
  revalidatePath("/admin/catalog");
  revalidatePath("/");
  revalidatePath("/category/mystery");
  if (slug) revalidatePath(`/vibe/${slug}`);
}

export async function createBoxAction(input: BoxInput) {
  await guard();
  if (input.name?.trim()) await createBox(input);
  refresh();
}
export async function updateBoxAction(slug: string, patch: Partial<Box>) {
  await guard();
  await updateBox(slug, patch);
  refresh(slug);
}
export async function setBoxVisibleAction(slug: string, show: boolean) {
  await guard();
  await setBoxStatus(slug, show ? "visible" : "hidden");
  refresh(slug);
}
export async function trashBoxAction(slug: string) {
  await guard();
  await setBoxStatus(slug, "trashed");
  refresh(slug);
}
export async function recoverBoxAction(slug: string) {
  await guard();
  await setBoxStatus(slug, "visible");
  refresh(slug);
}
export async function deleteBoxAction(slug: string) {
  await guard();
  await deleteBoxPermanent(slug);
  refresh(slug);
}
