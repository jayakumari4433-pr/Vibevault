"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { inr } from "@/lib/format";
import { vibeMap } from "@/lib/vibes";
import { VibeBadge, StatusPill } from "@/components/admin/ui";
import { Icon } from "@/components/icons";
import { orderStatusAction, orderEditAction, orderDeleteAction } from "@/app/admin/actions";
import type { DbOrder } from "@/lib/db";
import type { OrderStatus, VibeSlug } from "@/lib/types";

const STATUSES: OrderStatus[] = ["new", "packed", "shipped", "delivered"];
const STATUS_LABEL: Record<OrderStatus, string> = {
  new: "New",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
};

type EditForm = {
  customer_name: string;
  phone: string;
  email: string;
  city: string;
  pincode: string;
  address: string;
  amount: string;
};

export function OrdersClient({
  orders,
  images = {},
}: {
  orders: DbOrder[];
  images?: Record<string, string | null>;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<EditForm | null>(null);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const shown = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  function setStatus(id: string, status: OrderStatus) {
    startTransition(async () => {
      await orderStatusAction(id, status);
      router.refresh();
    });
  }
  function advance(o: DbOrder) {
    const idx = STATUSES.indexOf(o.status);
    setStatus(o.id, STATUSES[Math.min(idx + 1, STATUSES.length - 1)]);
  }

  function startEdit(o: DbOrder) {
    setConfirmDel(null);
    setEditing(o.id);
    setForm({
      customer_name: o.customer_name ?? "",
      phone: o.phone ?? "",
      email: o.email ?? "",
      city: o.city ?? "",
      pincode: o.pincode ?? "",
      address: o.address ?? "",
      amount: String(o.amount ?? 0),
    });
  }
  function saveEdit(id: string) {
    if (!form) return;
    startTransition(async () => {
      await orderEditAction(id, {
        customer_name: form.customer_name.trim() || null,
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        city: form.city.trim() || null,
        pincode: form.pincode.trim() || null,
        address: form.address.trim() || null,
        amount: Number(form.amount) || 0,
      });
      setEditing(null);
      setForm(null);
      router.refresh();
    });
  }
  function del(id: string) {
    startTransition(async () => {
      await orderDeleteAction(id);
      setConfirmDel(null);
      router.refresh();
    });
  }

  const boxSummary = (o: DbOrder) =>
    o.order_items.map((i) => (i.qty > 1 ? `${i.name} ×${i.qty}` : i.name)).join(", ") || "—";

  if (orders.length === 0) {
    return (
      <div className="card p-10 text-center">
        <p className="text-stone">No orders yet. Real orders will appear here the moment someone checks out. 🤍</p>
      </div>
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap gap-2">
        {(["all", ...STATUSES] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium capitalize transition-colors ${
              filter === s ? "border-transparent bg-ink text-cream" : "border-line bg-paper text-stone hover:text-ink"
            }`}
          >
            {s} {s !== "all" && `(${orders.filter((o) => o.status === s).length})`}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {shown.map((o) => {
          const img = images[o.id];
          return (
          <div key={o.id} className="card overflow-hidden">
            <div className="flex flex-col gap-4 p-5 md:flex-row md:items-center">
              {/* product photo */}
              {img ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover ring-1 ring-line" />
              ) : (
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-cream text-mute ring-1 ring-line">
                  <Icon.box width={22} height={22} />
                </div>
              )}

              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-ink">{o.id}</span>
                  <StatusPill status={o.status} />
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${o.payment === "cod" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>
                    {o.payment === "cod" ? "COD" : "Prepaid"}
                  </span>
                </div>
                <div className="mt-1.5 text-sm text-stone">
                  {o.customer_name} · {o.city} · {o.phone}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {o.vibe && <VibeBadge vibe={o.vibe as VibeSlug} />}
                  <span className="text-sm text-stone">{boxSummary(o)}</span>
                  {o.colour && <span className="rounded-full bg-cream px-2 py-0.5 text-xs text-stone">🎨 {o.colour}</span>}
                  {o.gifts && o.gifts > 0 ? (
                    <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-semibold text-clay-deep">🎁 {o.gifts} gift{o.gifts === 1 ? "" : "s"} to pack</span>
                  ) : null}
                </div>
              </div>

              <div className="flex items-center gap-3 md:flex-col md:items-end">
                <span className="text-xl font-bold text-ink">{inr(o.amount)}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2 md:justify-end">
                <div className="relative">
                  <select
                    value={o.status}
                    onChange={(e) => setStatus(o.id, e.target.value as OrderStatus)}
                    className="h-9 cursor-pointer appearance-none rounded-lg border border-line bg-paper pl-3 pr-8 text-sm font-medium text-ink outline-none transition-colors hover:border-stone/50 focus:border-clay"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                    ))}
                  </select>
                  <svg className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-mute" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </div>
                {o.status !== "delivered" && (
                  <button onClick={() => advance(o)} className="btn btn-accent h-9 px-3.5 text-xs">→ Next</button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 border-t border-line surface-cream px-5 py-3 text-sm">
              <button
                onClick={() => setExpanded(expanded === o.id ? null : o.id)}
                className="inline-flex items-center gap-1.5 font-medium text-clay hover:underline"
              >
                <Icon.clipboard width={15} height={15} />
                {expanded === o.id ? "Hide" : "See"} what to pack
              </button>
              {o.phone && (
                <a
                  href={`https://wa.me/91${o.phone.replace(/\D/g, "").slice(-10)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-stone hover:text-ink"
                >
                  <Icon.whatsapp width={15} height={15} /> WhatsApp buyer
                </a>
              )}
              <button
                onClick={() => (editing === o.id ? setEditing(null) : startEdit(o))}
                className="inline-flex items-center gap-1.5 text-stone hover:text-ink"
              >
                <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
                {editing === o.id ? "Close edit" : "Edit"}
              </button>
              {/* delete — two-step confirm */}
              <div className="ml-auto flex items-center gap-2">
                {confirmDel === o.id ? (
                  <>
                    <span className="text-xs text-stone">Delete this order permanently?</span>
                    <button
                      onClick={() => del(o.id)}
                      disabled={pending}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                    >
                      <Icon.trash width={14} height={14} /> Yes, delete
                    </button>
                    <button onClick={() => setConfirmDel(null)} className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-stone hover:text-ink">
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => { setConfirmDel(o.id); setEditing(null); }}
                    className="inline-flex items-center gap-1.5 text-stone hover:text-red-600"
                  >
                    <Icon.trash width={15} height={15} /> Delete
                  </button>
                )}
              </div>
            </div>

            {/* edit panel */}
            {editing === o.id && form && (
              <div className="border-t border-line bg-cream p-5">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <EditField label="Customer name" value={form.customer_name} onChange={(v) => setForm({ ...form, customer_name: v })} />
                  <EditField label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
                  <EditField label="Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
                  <EditField label="City" value={form.city} onChange={(v) => setForm({ ...form, city: v })} />
                  <EditField label="Pincode" value={form.pincode} onChange={(v) => setForm({ ...form, pincode: v })} />
                  <EditField label="Amount (₹)" value={form.amount} onChange={(v) => setForm({ ...form, amount: v.replace(/[^\d.]/g, "") })} />
                  <div className="sm:col-span-2 lg:col-span-3">
                    <EditField label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} />
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => saveEdit(o.id)} disabled={pending} className="btn btn-accent h-9 px-5 text-sm disabled:opacity-60">
                    {pending ? "Saving…" : "Save changes"}
                  </button>
                  <button onClick={() => { setEditing(null); setForm(null); }} className="rounded-lg border border-line px-5 py-2 text-sm font-medium text-stone hover:text-ink">
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {expanded === o.id && (
              <div className="border-t border-line bg-cream p-5">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <PackCell label="Email" value={o.email ?? "—"} />
                  <PackCell label="Pincode" value={o.pincode ?? "—"} />
                  <PackCell label="Address" value={o.address ?? "—"} />
                  <PackCell label="Vibe" value={o.vibe ? vibeMap[o.vibe as VibeSlug]?.name ?? o.vibe : "—"} />
                </div>
                <div className="mt-3 space-y-2">
                  {o.order_items.map((it) => (
                    <div key={it.id} className="rounded-xl border border-line bg-paper p-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-ink">{it.name} {it.qty > 1 && `×${it.qty}`}</span>
                        <span className="text-stone">{inr(it.price * it.qty)}</span>
                      </div>
                      <div className="mt-1 flex flex-wrap gap-2 text-xs text-stone">
                        {it.vibe && <span className="rounded-full bg-cream px-2 py-0.5">Vibe: {it.vibe}</span>}
                        {it.colour && <span className="rounded-full bg-cream px-2 py-0.5">🎨 {it.colour}</span>}
                        {it.category && <span className="rounded-full bg-cream px-2 py-0.5">{it.category}</span>}
                      </div>
                      {it.note && <div className="mt-1 italic text-mute">“{it.note}”</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          );
        })}
      </div>
    </>
  );
}

function EditField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="text-xs text-mute">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-clay"
      />
    </label>
  );
}

function PackCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-paper p-3">
      <div className="text-xs text-mute">{label}</div>
      <div className="mt-0.5 font-semibold text-ink">{value}</div>
    </div>
  );
}
