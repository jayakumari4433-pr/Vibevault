"use client";

import { useState, useTransition } from "react";
import { PageHeader } from "@/components/admin/ui";
import { Toggle } from "@/components/admin/Toggle";
import { Icon } from "@/components/icons";
import { saveSettingsAction } from "@/app/admin/settings-actions";
import type { StoreSettings } from "@/lib/settings";

export function SettingsForm({ initial }: { initial: StoreSettings }) {
  const [s, setS] = useState<StoreSettings>(initial);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();

  function set<K extends keyof StoreSettings>(k: K, v: StoreSettings[K]) {
    setS((prev) => ({ ...prev, [k]: v }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const res = await saveSettingsAction(s);
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      } else {
        alert("Couldn't save. Is Supabase connected?");
      }
    });
  }

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-6">
      <PageHeader title="Settings" sub="These apply across your live store — WhatsApp number, shipping and COD." />

      <Section title="WhatsApp" desc="Your business number. Used for every 'WhatsApp us' link on the store.">
        <label className="block">
          <span className="text-sm font-medium text-stone">WhatsApp business number</span>
          <input
            value={s.whatsapp}
            onChange={(e) => set("whatsapp", e.target.value)}
            placeholder="+91 80000 00000"
            className="field mt-1.5"
          />
          <span className="mt-1 block text-xs text-mute">
            Any format — we use the digits. Customers open: wa.me/{s.whatsapp.replace(/\D/g, "")}
          </span>
        </label>
        <div className="flex items-center justify-between">
          <span className="text-sm text-stone">Auto-send packed/shipped updates</span>
          <Toggle on={s.autosend} onChange={(v) => set("autosend", v)} label="Auto-send updates" />
        </div>
      </Section>

      <Section title="Shipping" desc="Free-shipping threshold and the flat rate below it. Applied at checkout.">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-stone">Free shipping above (₹)</span>
            <input type="number" value={s.freeShippingAbove} onChange={(e) => set("freeShippingAbove", Number(e.target.value))} className="field mt-1.5" />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-stone">Flat rate below (₹)</span>
            <input type="number" value={s.flatRate} onChange={(e) => set("flatRate", Number(e.target.value))} className="field mt-1.5" />
          </label>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-stone">Enable Cash on Delivery</span>
          <Toggle on={s.codEnabled} onChange={(v) => set("codEnabled", v)} label="Enable COD" />
        </div>
      </Section>

      <Section title="Pickup address" desc="Where couriers collect your parcels.">
        <label className="block">
          <span className="text-sm font-medium text-stone">Business name</span>
          <input value={s.pickup.business} onChange={(e) => set("pickup", { ...s.pickup, business: e.target.value })} className="field mt-1.5" />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-stone">Address</span>
          <input value={s.pickup.address} onChange={(e) => set("pickup", { ...s.pickup, address: e.target.value })} className="field mt-1.5" placeholder="Street, area" />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-stone">City</span>
            <input value={s.pickup.city} onChange={(e) => set("pickup", { ...s.pickup, city: e.target.value })} className="field mt-1.5" />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-stone">Pincode</span>
            <input value={s.pickup.pincode} onChange={(e) => set("pickup", { ...s.pickup, pincode: e.target.value })} className="field mt-1.5" />
          </label>
        </div>
      </Section>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="btn btn-accent h-11 px-6">
          {saved ? (<><Icon.check width={16} height={16} /> Saved</>) : pending ? "Saving…" : "Save settings"}
        </button>
        <p className="text-xs text-mute">Razorpay keys live in your env file, not here — for security.</p>
      </div>
    </form>
  );
}

function Section({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="card p-6">
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      <p className="mt-1 text-sm text-mute">{desc}</p>
      <div className="mt-5 space-y-4">{children}</div>
    </div>
  );
}
