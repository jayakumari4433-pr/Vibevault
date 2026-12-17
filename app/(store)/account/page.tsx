"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { inr } from "@/lib/format";
import { Icon, type IconName } from "@/components/icons";

type Status = "new" | "packed" | "shipped" | "delivered";
interface OrderItem { name: string; price: number; qty: number; href?: string | null; image?: string | null }
interface MyOrder {
  id: string;
  status: Status;
  amount: number;
  shipping: number;
  payment: string;
  placed_at: string;
  address: string | null;
  city: string | null;
  pincode: string | null;
  note: string | null;
  items: OrderItem[];
}

const STEPS: { key: Status; label: string }[] = [
  { key: "new", label: "Placed" },
  { key: "packed", label: "Packing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];
const STATUS_BADGE: Record<Status, string> = {
  new: "bg-[var(--accent-soft)] text-clay",
  packed: "bg-amber-100 text-amber-700",
  shipped: "bg-sky-100 text-sky-700",
  delivered: "bg-emerald-100 text-emerald-700",
};
const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

type Tab = "overview" | "orders" | "profile";

export default function AccountPage() {
  const { user, ready, signIn, signOut } = useAuth();
  const [orders, setOrders] = useState<MyOrder[] | null>(null);
  const [tab, setTab] = useState<Tab>("overview");

  useEffect(() => {
    if (!user?.email) return;
    fetch("/api/my-orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: user.email }),
    })
      .then((r) => r.json())
      .then((d) => setOrders(d.orders ?? []))
      .catch(() => setOrders([]));
  }, [user?.email]);

  if (!ready) return <div className="vv-container py-20 text-center text-mute">Loading…</div>;
  if (!user) {
    return (
      <div className="vv-container py-20 text-center">
        <p className="text-stone">You&apos;re not logged in.</p>
        <Link href="/login" className="btn btn-accent mt-4">Log in / Sign up</Link>
      </div>
    );
  }

  const orderCount = orders?.length ?? 0;
  const delivered = orders?.filter((o) => o.status === "delivered").length ?? 0;
  const totalSpent = orders?.reduce((s, o) => s + o.amount, 0) ?? 0;
  const active = orders?.filter((o) => o.status !== "delivered").length ?? 0;

  const nav: { id: Tab; label: string; icon: IconName }[] = [
    { id: "overview", label: "Overview", icon: "dashboard" },
    { id: "orders", label: "My Orders", icon: "box" },
    { id: "profile", label: "Profile", icon: "users" },
  ];

  return (
    <div className="vv-container py-10">
      <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
        {/* Sidebar */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-full bg-cream text-lg font-bold text-clay">
                {user.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="truncate font-bold text-ink">{user.name}</div>
                <div className="truncate text-xs text-stone">{user.email}</div>
              </div>
            </div>
            <nav className="mt-5 flex gap-2 lg:flex-col">
              {nav.map((n) => {
                const I = Icon[n.icon];
                const on = tab === n.id;
                return (
                  <button
                    key={n.id}
                    onClick={() => setTab(n.id)}
                    className={`flex flex-1 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors lg:flex-none ${
                      on ? "bg-[var(--accent-soft)] text-ink" : "text-stone hover:bg-cream hover:text-ink"
                    }`}
                  >
                    <I width={18} height={18} className={on ? "text-clay" : ""} />
                    {n.label}
                  </button>
                );
              })}
            </nav>
            <button onClick={signOut} className="mt-2 hidden w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-stone hover:bg-cream hover:text-ink lg:flex">
              <Icon.lock width={18} height={18} /> Log out
            </button>
          </div>
        </aside>

        {/* Content */}
        <div className="min-w-0 space-y-6">
          {tab === "overview" && (
            <>
              <div className="card tint p-6 md:p-8">
                <h1 className="text-2xl font-bold text-ink md:text-3xl">Hi, {user.name.split(" ")[0]} 👋</h1>
                <p className="mt-1 text-stone">Here&apos;s everything in your vault.</p>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Stat k="Orders" v={String(orderCount)} />
                <Stat k="In progress" v={String(active)} />
                <Stat k="Delivered" v={String(delivered)} />
                <Stat k="Total spent" v={inr(totalSpent)} />
              </div>

              <div className="card p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-ink">Recent orders</h2>
                  {orderCount > 2 && (
                    <button onClick={() => setTab("orders")} className="text-sm font-medium text-clay hover:underline">View all</button>
                  )}
                </div>
                {orders === null && <p className="mt-4 text-sm text-mute">Loading…</p>}
                {orders !== null && orders.length === 0 && (
                  <div className="mt-4 rounded-xl border border-dashed border-line p-6 text-center">
                    <p className="text-stone">No orders yet.</p>
                    <Link href="/" className="btn btn-accent mt-3 h-10 text-sm">Shop a surprise</Link>
                  </div>
                )}
                <div className="mt-4 space-y-3">
                  {orders?.slice(0, 2).map((o) => <OrderRow key={o.id} o={o} />)}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Link href="/" className="card flex items-center gap-3 p-5 lift">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-cream text-clay"><Icon.box width={22} height={22} /></span>
                  <div><div className="font-semibold text-ink">Shop a surprise</div><div className="text-xs text-stone">Pick your next box</div></div>
                </Link>
                <Link href="/contact" className="card flex items-center gap-3 p-5 lift">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-cream text-clay"><Icon.whatsapp width={22} height={22} /></span>
                  <div><div className="font-semibold text-ink">Need help?</div><div className="text-xs text-stone">Reach our team</div></div>
                </Link>
              </div>
            </>
          )}

          {tab === "orders" && (
            <div className="card p-6">
              <h2 className="text-lg font-bold text-ink">My orders</h2>
              <p className="mt-1 text-sm text-stone">Everything you&apos;ve purchased, with live status.</p>
              {orders === null && <p className="mt-5 text-sm text-mute">Loading…</p>}
              {orders !== null && orders.length === 0 && (
                <div className="mt-5 rounded-xl border border-dashed border-line p-6 text-center">
                  <p className="text-stone">No orders yet.</p>
                  <Link href="/" className="btn btn-accent mt-3 h-10 text-sm">Place your first order</Link>
                </div>
              )}
              <div className="mt-5 space-y-5">
                {orders?.map((o) => <OrderCard key={o.id} o={o} />)}
              </div>
            </div>
          )}

          {tab === "profile" && <ProfileCard user={user} onSave={signIn} />}

          <button onClick={signOut} className="btn btn-ghost w-full lg:hidden">
            <Icon.lock width={16} height={16} /> Log out
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="card p-5 text-center">
      <div className="text-2xl font-bold text-ink sm:text-3xl">{v}</div>
      <div className="mt-1 text-xs text-stone">{k}</div>
    </div>
  );
}

function OrderRow({ o }: { o: MyOrder }) {
  return (
    <Link href={`/order/${o.id}`} className="flex items-center gap-4 rounded-xl border border-line bg-paper p-4 transition-colors hover:bg-cream">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cream text-clay"><Icon.box width={22} height={22} /></span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-ink">{o.id}</span>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[o.status]}`}>
            {STEPS.find((s) => s.key === o.status)?.label}
          </span>
        </div>
        <div className="truncate text-xs text-stone">{o.items.map((i) => i.name).join(", ")} · {fmtDate(o.placed_at)}</div>
      </div>
      <div className="text-right">
        <div className="font-bold text-ink">{inr(o.amount)}</div>
        <div className="inline-flex items-center gap-0.5 text-xs font-medium text-clay">{o.status === "delivered" ? "View" : "Track"} <Icon.arrow width={13} height={13} /></div>
      </div>
    </Link>
  );
}

function OrderCard({ o }: { o: MyOrder }) {
  const currentIndex = STEPS.findIndex((s) => s.key === o.status);
  return (
    <div className="rounded-xl border border-line bg-paper p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-bold text-ink">{o.id}</span>
          <span className={`ml-2 rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[o.status]}`}>
            {STEPS.find((s) => s.key === o.status)?.label}
          </span>
        </div>
        <div className="text-sm text-stone">Ordered {fmtDate(o.placed_at)}</div>
      </div>

      {/* status stepper */}
      <div className="mt-5 flex items-center">
        {STEPS.map((s, i) => {
          const done = i <= currentIndex;
          return (
            <div key={s.key} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center">
                <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${done ? "bg-ink text-cream" : "border border-line bg-paper text-mute"}`}>
                  {i < currentIndex ? <Icon.check width={13} height={13} /> : i + 1}
                </span>
                <span className={`mt-1.5 text-[11px] ${done ? "font-semibold text-ink" : "text-mute"}`}>{s.label}</span>
              </div>
              {i < STEPS.length - 1 && <span className={`mx-1 h-0.5 flex-1 ${i < currentIndex ? "bg-ink" : "bg-line"}`} />}
            </div>
          );
        })}
      </div>

      {/* items — each links back to its product so you can reorder or review */}
      <ul className="mt-5 space-y-1 border-t border-line pt-4 text-sm">
        {o.items.map((it, i) => (
          <li key={i} className="flex items-center justify-between gap-3 rounded-lg px-1 py-1.5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-cream text-clay">
                {it.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={it.image} alt={it.name} className="h-full w-full object-cover" />
                ) : (
                  <Icon.box width={18} height={18} />
                )}
              </span>
              <div className="min-w-0">
                {it.href ? (
                  <Link href={it.href} className="block truncate font-medium text-ink hover:text-clay hover:underline">
                    {it.name} {it.qty > 1 && `× ${it.qty}`}
                  </Link>
                ) : (
                  <span className="block truncate font-medium text-ink">{it.name} {it.qty > 1 && `× ${it.qty}`}</span>
                )}
                {it.href && (
                  <Link href={it.href} className="inline-flex items-center gap-1 text-xs font-semibold text-clay hover:underline">
                    <Icon.star width={12} height={12} />
                    {o.status === "delivered" ? "Write a review" : "View product"}
                  </Link>
                )}
              </div>
            </div>
            <span className="shrink-0 font-medium text-ink">{inr(it.price * it.qty)}</span>
          </li>
        ))}
        <li className="flex justify-between border-t border-line pt-3 font-bold text-ink">
          <span>Total {o.payment === "cod" ? "(COD)" : "(Paid)"}</span>
          <span>{inr(o.amount)}</span>
        </li>
      </ul>

      {(o.address || o.city) && (
        <div className="mt-4 rounded-lg bg-cream p-3 text-xs text-stone">
          <span className="font-semibold text-ink">Delivering to: </span>
          {[o.address, o.city, o.pincode].filter(Boolean).join(", ")}
        </div>
      )}
      {o.note && <div className="mt-2 text-xs italic text-mute">Your note: “{o.note}”</div>}

      <Link href={`/order/${o.id}`} className="btn btn-ghost mt-4 h-10 w-full text-sm">
        {o.status === "delivered" ? "View order & leave a review" : "Track this order"} <Icon.arrow width={16} height={16} />
      </Link>
    </div>
  );
}

function ProfileCard({ user, onSave }: { user: { name: string; phone: string; email: string }; onSave: (u: { name: string; phone: string; email: string }) => void }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user.name, phone: user.phone, email: user.email });
  const [saving, setSaving] = useState(false);

  const phoneOk = /^\d{10}$/.test(form.phone.replace(/\D/g, "").slice(-10));
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  const valid = form.name.trim().length > 1 && phoneOk && emailOk;

  function save() {
    if (!valid) return;
    setSaving(true);
    const profile = { name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() };
    fetch("/api/account", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(profile) }).catch(() => {});
    onSave(profile);
    setEditing(false);
    setSaving(false);
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-ink">Profile</h2>
        {!editing && (
          <button onClick={() => { setForm({ name: user.name, phone: user.phone, email: user.email }); setEditing(true); }} className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-stone hover:text-ink">Edit</button>
        )}
      </div>
      {editing ? (
        <div className="mt-4 space-y-3">
          <label className="block"><span className="text-sm font-medium text-stone">Name</span>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field mt-1.5" /></label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block"><span className="text-sm font-medium text-stone">Phone</span>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="field mt-1.5" type="tel" /></label>
            <label className="block"><span className="text-sm font-medium text-stone">Email</span>
              <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="field mt-1.5" type="email" /></label>
          </div>
          <div className="flex gap-2 pt-1">
            <button onClick={save} disabled={!valid || saving} className="btn btn-accent h-10 px-5 text-sm">{saving ? "Saving…" : "Save changes"}</button>
            <button onClick={() => setEditing(false)} className="btn btn-ghost h-10 px-5 text-sm">Cancel</button>
          </div>
          {!valid && <p className="text-xs text-mute">Name, a 10-digit phone and a valid email are needed.</p>}
        </div>
      ) : (
        <dl className="mt-4 space-y-3 border-t border-line pt-5 text-sm">
          <div className="flex justify-between"><dt className="text-stone">Name</dt><dd className="font-medium text-ink">{user.name}</dd></div>
          <div className="flex justify-between"><dt className="text-stone">Phone</dt><dd className="font-medium text-ink">{user.phone}</dd></div>
          <div className="flex justify-between"><dt className="text-stone">Email</dt><dd className="font-medium text-ink">{user.email}</dd></div>
        </dl>
      )}
    </div>
  );
}
