"use server";

import { revalidatePath } from "next/cache";
import { isAdmin } from "./auth";
import { createPost, updatePost, deletePost, type BlogPost } from "@/lib/blog";

async function guard() {
  if (!(await isAdmin())) throw new Error("Not authorized");
}
function refresh(slug?: string) {
  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  if (slug) revalidatePath(`/blog/${slug}`);
}

export async function createPostAction(input: { title: string; excerpt: string; cover?: string; body: string; published: boolean }) {
  await guard();
  if (input.title.trim()) await createPost({ ...input, createdAt: new Date().toISOString() });
  refresh();
}
export async function updatePostAction(id: string, patch: Partial<BlogPost>) {
  await guard();
  await updatePost(id, patch);
  refresh(patch.slug);
}
export async function setPublishedAction(id: string, published: boolean) {
  await guard();
  await updatePost(id, { published });
  refresh();
}
export async function deletePostAction(id: string) {
  await guard();
  await deletePost(id);
  refresh();
}
