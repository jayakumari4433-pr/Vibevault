import { NextResponse } from "next/server";
import { addSubscriber } from "@/lib/newsletter";

/** Public newsletter sign-up. Stores the email and returns the welcome code. */
export async function POST(req: Request) {
  try {
    const { email } = await req.json().catch(() => ({ email: "" }));
    await addSubscriber(String(email ?? ""));
    // FIRST10 = 10% off first order — fulfils the on-screen "Get 10% off" offer.
    return NextResponse.json({ ok: true, code: "FIRST10" });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email." },
      { status: 400 },
    );
  }
}
