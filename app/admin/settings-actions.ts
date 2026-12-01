"use server";

import { revalidatePath } from "next/cache";
import { isAdmin } from "./auth";
import { saveSettings } from "@/lib/settings";
import type { StoreSettings } from "@/lib/settings";

export async function saveSettingsAction(s: StoreSettings): Promise<{ ok: boolean }> {
  if (!(await isAdmin())) return { ok: false };
  try {
    await saveSettings(s);
    revalidatePath("/admin/settings");
    revalidatePath("/", "layout"); // footer / storefront use the WhatsApp number
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
