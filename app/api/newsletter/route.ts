import { NextResponse } from "next/server";
import { addSubscriber } from "@/lib/newsletter";
import { sendEmail, welcomeEmailHtml } from "@/lib/email";

const CODE = "FIRST10"; // 10% off first order — fulfils the "Get 10% off" offer

/** Public newsletter sign-up. Stores the email, emails the welcome code
 *  (best-effort), and returns the code for instant on-screen display. */
export async function POST(req: Request) {
  try {
    const { email } = await req.json().catch(() => ({ email: "" }));
    const addr = String(email ?? "").trim();
    const { added } = await addSubscriber(addr);
    // Only email brand-new subscribers; never block the response on it.
    if (added) {
      await sendEmail({
        to: addr,
        subject: "Welcome to Clue & Charm — here's 10% off ✨",
        html: welcomeEmailHtml(CODE),
      }).catch(() => {});
    }
    return NextResponse.json({ ok: true, code: CODE });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email." },
      { status: 400 },
    );
  }
}
