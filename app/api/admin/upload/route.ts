import { NextResponse } from "next/server";
import { uploadPublicFile } from "@/lib/storage";
import { isAdmin } from "@/app/admin/auth";

const MAX_IMAGE = 8 * 1024 * 1024; // 8MB

/** Admin image upload — admin only. Stores a product photo in Supabase Storage
 *  (public `uploads` bucket) and returns its public URL. */
export async function POST(req: Request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ ok: false, error: "Not authorized." }, { status: 401 });
    }
    const fd = await req.formData();
    const file = fd.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ ok: false, error: "No file received." }, { status: 400 });
    }
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ ok: false, error: "Please upload an image." }, { status: 400 });
    }
    if (file.size > MAX_IMAGE) {
      return NextResponse.json({ ok: false, error: "Image is too large (max 8MB)." }, { status: 400 });
    }

    const buf = Buffer.from(await file.arrayBuffer());
    const ext = file.name.split(".").pop() || "jpg";
    const url = await uploadPublicFile(buf, { dir: "catalog", ext, contentType: file.type });
    if (!url) {
      return NextResponse.json({ ok: false, error: "Upload failed." }, { status: 500 });
    }
    return NextResponse.json({ ok: true, url });
  } catch (err) {
    console.error("[admin/upload]", err);
    return NextResponse.json({ ok: false, error: "Upload failed." }, { status: 500 });
  }
}
