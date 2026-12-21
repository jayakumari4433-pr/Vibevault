import "server-only";
import fs from "node:fs";
import path from "node:path";
import { supabaseAdmin, supabaseConfigured } from "./supabase/admin";

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  cover?: string;
  body: string; // plain text / light markdown (## heading, blank line = new paragraph)
  published: boolean;
  createdAt: string;
}

const KEY = "blog";
const FILE = path.join(process.cwd(), "data", "blog.json");

async function read(): Promise<BlogPost[]> {
  if (supabaseConfigured()) {
    try {
      const { data } = await supabaseAdmin().from("settings").select("value").eq("key", KEY).maybeSingle();
      return (data?.value as BlogPost[]) ?? [];
    } catch {
      return [];
    }
  }
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8")) as BlogPost[];
  } catch {
    return [];
  }
}

async function write(posts: BlogPost[]): Promise<void> {
  if (supabaseConfigured()) {
    const { error } = await supabaseAdmin().from("settings").upsert({ key: KEY, value: posts }, { onConflict: "key" });
    if (error) throw error;
    return;
  }
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(posts, null, 2));
  } catch {
    /* read-only fs */
  }
}

function slugify(s: string): string {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "post";
}

function sorted(posts: BlogPost[]): BlogPost[] {
  return [...posts].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function listPosts(): Promise<BlogPost[]> {
  return sorted(await read());
}
export async function listPublished(): Promise<BlogPost[]> {
  return sorted((await read()).filter((p) => p.published));
}
export async function getPost(slug: string): Promise<BlogPost | undefined> {
  return (await read()).find((p) => p.slug === slug);
}

export interface BlogInput {
  title: string;
  excerpt?: string;
  cover?: string;
  body?: string;
  published?: boolean;
  createdAt: string; // caller supplies (no Date in this runtime)
}

export async function createPost(input: BlogInput): Promise<string> {
  const posts = await read();
  let slug = slugify(input.title);
  if (posts.some((p) => p.slug === slug)) slug = `${slug}-${Math.random().toString(36).slice(2, 5)}`;
  posts.push({
    id: `post-${Math.random().toString(36).slice(2, 9)}`,
    slug,
    title: input.title.trim(),
    excerpt: (input.excerpt ?? "").trim(),
    cover: input.cover || undefined,
    body: input.body ?? "",
    published: input.published ?? false,
    createdAt: input.createdAt,
  });
  await write(posts);
  return slug;
}

export async function updatePost(id: string, patch: Partial<BlogPost>): Promise<void> {
  const posts = await read();
  const p = posts.find((x) => x.id === id);
  if (p) {
    Object.assign(p, patch);
    await write(posts);
  }
}

export async function deletePost(id: string): Promise<void> {
  await write((await read()).filter((p) => p.id !== id));
}
