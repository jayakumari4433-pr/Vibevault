"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { inr } from "@/lib/format";
import { Icon } from "@/components/icons";
import { Toggle } from "@/components/admin/Toggle";
import type { Coupon } from "@/lib/coupons-types";
import { addCouponAction, toggleCouponAction, deleteCouponAction, editCouponAction } from "@/app/admin/coupon-actions";

export function CouponsManager({ coupons }: { coupons: Coupon[] }) {
  const router = useRouter();
  const [, start] = useTransition();
  const run = (fn: () => Promise<void>) => start(async () => { await fn(); router.refresh(); });

  const [form, setForm] = useState({ code: "", description: "", type: "percent" as "percent" | "flat", value: "", minOrder: "" });
  const [editing, setEditing] = useState<string | null>(null);
  const [edit, setEdit] = useState({ description: "", type: "percent" as "percent" | "flat", value: "", minOrder: "" });

  function startEdit(c: Coupon) {
    setEditing(c.code);
    setEdit({ description: c.description, type: c.type, value: String(c.value), minOrder: String(c.minOrder) });
  }
  function saveEdit(code: string) {
    run(() =>
      editCouponAction(code, {
        description: edit.description.trim(),
        type: edit.type,
        value: Number(edit.value) || 0,
        minOrder: Number(edit.minOrder) || 0,
      }),
    );
    setEditing(null);
  }

  function create() {
    if (!form.code.trim() || !form.value) return;
    run(() =>
      addCouponAction({
        code: form.code.trim().toUpperCase(),
        description: form.description.trim(),
        type: form.type,
        value: Number(form.value) || 0,
        minOrder: Number(form.minOrder) || 0,
        active: true,
      }),
    );
    setForm({ code: "", description: "", type: "percent", value: "", minOrder: "" });
  }

  return (
    <div className="space-y-6">
      {/* create */}
      <div className="card p-6">
        <h2 className="text-lg font-bold text-ink">New coupon</h2>
        <p className="mt-1 text-sm text-stone">Customers enter the code at checkout to get the discount.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="CODE e.g. FIRST10" className="field uppercase sm:col-span-2" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as "percent" | "flat" })} className="field">
            <option value="percent">% off</option>
            <option value="flat">₹ off</option>
          </select>
          <input value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder={form.type === "percent" ? "e.g. 10" : "e.g. 50"} inputMode="numeric" className="field" />
          <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short description" className="field sm:col-span-2" />
          <input value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })} placeholder="Min order ₹ (0 = none)" inputMode="numeric" className="field" />
          <button onClick={create} className="btn btn-accent">Add coupon</button>
        </div>
      </div>

      {/* list */}
      <div className="grid gap-4 md:grid-cols-2">
        {coupons.map((c) => (
          <div key={c.code} className="card p-5">
            {editing === c.code ? (
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg border border-line bg-cream px-3 py-1 font-mono text-sm font-bold text-ink">{c.code}</span>
                  <span className="text-xs text-mute">editing</span>
                </div>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  <select value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value as "percent" | "flat" })} className="field">
                    <option value="percent">% off</option>
                    <option value="flat">₹ off</option>
                  </select>
                  <input value={edit.value} onChange={(e) => setEdit({ ...edit, value: e.target.value })} placeholder={edit.type === "percent" ? "e.g. 10" : "e.g. 50"} inputMode="numeric" className="field" />
                  <input value={edit.minOrder} onChange={(e) => setEdit({ ...edit, minOrder: e.target.value })} placeholder="Min order ₹ (0 = none)" inputMode="numeric" className="field" />
                  <input value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} placeholder="Description" className="field sm:col-span-2" />
                </div>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => saveEdit(c.code)} className="btn btn-accent h-9 flex-1 text-sm">Save</button>
                  <button onClick={() => setEditing(null)} className="btn btn-ghost h-9 flex-1 text-sm">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg border border-line bg-cream px-3 py-1 font-mono text-sm font-bold text-ink">{c.code}</span>
                    <span className="rounded-full bg-cream px-2 py-0.5 text-xs text-stone">
                      {c.type === "percent" ? `${c.value}% off` : `${inr(c.value)} off`}
                    </span>
                  </div>
                  {c.description && <p className="mt-2 text-sm text-stone">{c.description}</p>}
                  <p className="mt-1 text-xs text-mute">
                    {c.minOrder > 0 ? `Min ${inr(c.minOrder)} · ` : ""}{c.uses} used
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button onClick={() => startEdit(c)} className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-stone hover:text-ink" aria-label="Edit">
                    Edit
                  </button>
                  <Toggle on={c.active} onChange={(v) => run(() => toggleCouponAction(c.code, v))} label={c.active ? "Deactivate" : "Activate"} />
                  <button onClick={() => { if (confirm(`Delete ${c.code}?`)) run(() => deleteCouponAction(c.code)); }} className="text-mute hover:text-clay" aria-label="Delete">
                    <Icon.trash width={16} height={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
        {coupons.length === 0 && <p className="text-sm text-mute">No coupons yet — add one above.</p>}
      </div>
    </div>
  );
}
