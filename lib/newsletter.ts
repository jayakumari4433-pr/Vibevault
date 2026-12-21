import "server-only";
import fs from "node:fs";
import path from "node:path";
import { supabaseAdmin, supabaseConfigured } from "./supabase/admin";

export type Subscriber = { email: string; createdAt: string };

const FILE = path.join(process.cwd(), "data", "newsletter.json");
const SETTINGS_KEY = "newsletter";

/* Newsletter subscribers live as a JSON array in the Supabase `settings`
 * table (key = "newsletter") so sign-ups persist on serverless; falls back
 * to a local file for offline dev. */

async function readStore(): Promise<Subscriber[] | null> {
  if (supabaseConfigured()) {
    try {
      const { data } = await supabaseAdmin()
        .from("settings")
        .select("value")
        .eq("key", SETTINGS_KEY)
        .maybeSingle();
      return (data?.value as Subscriber[]) ?? null;
    } catch {
      return null;
    }
  }
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8")) as Subscriber[];
  } catch {
    return null;
  }
}

async function writeStore(list: Subscriber[]): Promise<void> {
  if (supabaseConfigured()) {
    const { error } = await supabaseAdmin()
      .from("settings")
      .upsert({ key: SETTINGS_KEY, value: list }, { onConflict: "key" });
    if (error) throw error;
    return;
  }
  try {
    const dir = path.dirname(FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(list, null, 2));
  } catch {
    /* read-only fs */
  }
}

export async function listSubscribers(): Promise<Subscriber[]> {
  return (await readStore()) ?? [];
}

/** Add an email to the list (deduped, case-insensitive). Returns whether it
 *  was a brand-new subscriber. */
export async function addSubscriber(emailRaw: string): Promise<{ added: boolean }> {
  const email = emailRaw.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("invalid email");
  const list = (await readStore()) ?? [];
  if (list.some((s) => s.email === email)) return { added: false };
  list.push({ email, createdAt: new Date().toISOString() });
  await writeStore(list);
  return { added: true };
}
