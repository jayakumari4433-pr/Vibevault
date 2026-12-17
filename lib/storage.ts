import "server-only";
import fs from "node:fs";
import path from "node:path";
import { supabaseAdmin, supabaseConfigured } from "./supabase/admin";

const BUCKET = "uploads";

/**
 * Store an uploaded file and return a public URL.
 * - With Supabase: uploads to the public `uploads` bucket (survives serverless).
 * - Without Supabase (local dev): writes to /public/uploads/<dir> on disk.
 *
 * `dir` is a sub-folder like "catalog" or "reviews"; `ext` the file extension.
 */
export async function uploadPublicFile(
  buf: Buffer,
  { dir, ext, contentType }: { dir: string; ext: string; contentType: string },
): Promise<string | null> {
  const safeExt = (ext || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const fname = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;
  const objectPath = `${dir}/${fname}`;

  if (supabaseConfigured()) {
    const sb = supabaseAdmin();
    const { error } = await sb.storage.from(BUCKET).upload(objectPath, buf, {
      contentType,
      upsert: false,
    });
    if (error) {
      console.error("[storage] upload failed:", error.message);
      return null;
    }
    const { data } = sb.storage.from(BUCKET).getPublicUrl(objectPath);
    return data.publicUrl;
  }

  // local-dev fallback → /public/uploads/<dir>/<file>
  try {
    const diskDir = path.join(process.cwd(), "public", "uploads", dir);
    fs.mkdirSync(diskDir, { recursive: true });
    fs.writeFileSync(path.join(diskDir, fname), buf);
    return `/uploads/${dir}/${fname}`;
  } catch (e) {
    console.error("[storage] disk write failed:", e);
    return null;
  }
}
