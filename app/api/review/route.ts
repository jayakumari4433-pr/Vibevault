import { NextResponse } from "next/server";
import { addReview } from "@/lib/reviews-store";
import { uploadPublicFile } from "@/lib/storage";
import type { ReviewMedia } from "@/lib/reviews-types";

const MAX_FILES = 4;
const MAX_IMAGE = 6 * 1024 * 1024; // 6MB
const MAX_VIDEO = 30 * 1024 * 1024; // 30MB

export async function POST(req: Request) {
  try {
    const fd = await req.formData();
    const name = String(fd.get("name") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();
    const city = String(fd.get("city") ?? "").trim();
    const text = String(fd.get("text") ?? "").trim();
    const orderId = String(fd.get("orderId") ?? "").trim();
    const product = String(fd.get("product") ?? "").trim();
    const rating = Math.max(1, Math.min(5, Number(fd.get("rating")) || 5));

    if (!name || text.length < 3) {
      return NextResponse.json({ ok: false, error: "Please add your name and a few words." }, { status: 400 });
    }

    // save media files to Supabase Storage (public uploads bucket, reviews/)
    const media: ReviewMedia[] = [];
    const files = fd.getAll("media").filter((f): f is File => f instanceof File && f.size > 0).slice(0, MAX_FILES);
    for (const file of files) {
      const isVideo = file.type.startsWith("video/");
      const isImage = file.type.startsWith("image/");
      if (!isVideo && !isImage) continue;
      if (isImage && file.size > MAX_IMAGE) continue;
      if (isVideo && file.size > MAX_VIDEO) continue;
      const ext = file.name.split(".").pop() || (isVideo ? "mp4" : "jpg");
      const buf = Buffer.from(await file.arrayBuffer());
      const url = await uploadPublicFile(buf, { dir: "reviews", ext, contentType: file.type });
      if (url) media.push({ url, type: isVideo ? "video" : "image" });
    }

    await addReview({ name, email: email || undefined, city: city || undefined, orderId: orderId || undefined, product: product || undefined, rating, text, media });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[review]", err);
    return NextResponse.json({ ok: false, error: "Could not submit your review." }, { status: 500 });
  }
}
