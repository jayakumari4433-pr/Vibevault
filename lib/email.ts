import "server-only";

/* Transactional email via Resend's REST API (no SDK dependency).
 * Sending is best-effort: if the key is missing or Resend rejects the
 * recipient (e.g. before the domain is verified), we swallow the error so
 * the calling flow (newsletter sign-up, checkout) still succeeds. */

const FROM = process.env.RESEND_FROM || "Clue & Charm <onboarding@resend.dev>";
// Where customer replies land (e.g. the business Gmail inbox).
const REPLY_TO = process.env.RESEND_REPLY_TO;

export async function sendEmail(opts: {
  to: string;
  subject: string;
  html: string;
}): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false; // email not configured — skip silently
  try {
    const body: Record<string, unknown> = {
      from: FROM,
      to: [opts.to],
      subject: opts.subject,
      html: opts.html,
    };
    if (REPLY_TO) body.reply_to = REPLY_TO;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Branded wrapper so every email looks like Clue & Charm. */
function shell(body: string): string {
  return `<div style="margin:0;background:#f7f1ea;padding:28px 0;font-family:Georgia,'Times New Roman',serif">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
      <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="max-width:480px;width:100%;background:#fffdf9;border:1px solid #ecdfce;border-radius:16px;overflow:hidden">
        <tr><td style="background:#4a1020;padding:22px 28px">
          <span style="color:#f6d781;font-size:20px;font-weight:bold;letter-spacing:.3px">Clue &amp; Charm</span>
        </td></tr>
        <tr><td style="padding:28px">${body}</td></tr>
        <tr><td style="padding:18px 28px;border-top:1px solid #f0e7da;color:#9b8c7a;font-size:12px;font-family:Arial,sans-serif">
          Follow the clue, find the charm · <a href="https://clueandcharm.com" style="color:#9b2d4f;text-decoration:none">clueandcharm.com</a>
        </td></tr>
      </table>
    </td></tr></table>
  </div>`;
}

export function welcomeEmailHtml(code: string): string {
  return shell(`
    <h1 style="margin:0 0 10px;color:#4a1020;font-size:24px">Welcome to the surprise ✨</h1>
    <p style="margin:0 0 16px;color:#5b4a3a;font-size:15px;line-height:1.6;font-family:Arial,sans-serif">
      You're on the list — thank you for joining Clue &amp; Charm. Here's
      <strong>10% off</strong> your first mystery box:
    </p>
    <div style="margin:0 0 18px;text-align:center">
      <span style="display:inline-block;border:2px dashed #e3b24a;border-radius:10px;padding:12px 22px;font-family:'Courier New',monospace;font-size:20px;font-weight:bold;letter-spacing:3px;color:#4a1020;background:#fdf6e8">${code}</span>
    </div>
    <div style="text-align:center">
      <a href="https://clueandcharm.com/category/mystery" style="display:inline-block;background:#9b2d4f;color:#fff;text-decoration:none;padding:12px 26px;border-radius:999px;font-family:Arial,sans-serif;font-weight:bold;font-size:14px">Shop mystery boxes →</a>
    </div>`);
}
