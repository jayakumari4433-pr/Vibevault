import Link from "next/link";
import { getDashboardStats, getReviews } from "@/lib/db";
import { listSubscribers } from "@/lib/newsletter";
import { supabaseConfigured } from "@/lib/supabase/admin";
import { inr } from "@/lib/format";
import { PageHeader, StatCard, VibeBadge, StatusPill } from "@/components/admin/ui";
import { SetupBanner } from "@/components/admin/SetupBanner";
import type { OrderStatus, VibeSlug } from "@/lib/types";

export const dynamic = "force-dynamic";

const PIPELINE: { key: OrderStatus; label: string; color: string }[] = [
  { key: "new", label: "New", color: "#b14a63" },
  { key: "packed", label: "Packed", color: "#d08a2e" },
  { key: "shipped", label: "Shipped", color: "#3b82c4" },
  { key: "delivered", label: "Delivered", color: "#3fa06a" },
];

function istParts() {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", hour12: false }).format(new Date()),
  );
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const date = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
  return { greeting, date };
}

export default async function AdminDashboard() {
  const configured = supabaseConfigured();
  let stats: Awaited<ReturnType<typeof getDashboardStats>> | null = null;
  let pendingReviews = 0;
  let subscribers = 0;
  let errored = false;
  if (configured) {
    try {
      stats = await getDashboardStats();
      const [reviews, subs] = await Promise.all([
        getReviews().catch(() => []),
        listSubscribers().catch(() => []),
      ]);
      pendingReviews = reviews.filter((r) => r.status === "pending").length;
      subscribers = subs.length;
    } catch {
      errored = true;
    }
  }

  const { greeting, date } = istParts();
  const maxPipe = Math.max(1, ...PIPELINE.map((p) => stats?.statusCounts[p.key] ?? 0));

  return (
    <div>
      <PageHeader title={`${greeting}, Jaya 👋`} sub={`${date} · here's how Clue & Charm is doing.`} />
      {(!configured || errored) && <SetupBanner errored={errored} />}

      {/* ── KPI row ─────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Revenue (all time)" value={inr(stats?.revenue ?? 0)} accent="#C6A24B" hint={`${stats?.ordersCount ?? 0} order${(stats?.ordersCount ?? 0) === 1 ? "" : "s"}`} />
        <StatCard label="Orders" value={String(stats?.ordersCount ?? 0)} hint={`${stats?.deliveredCount ?? 0} delivered`} />
        <StatCard label="Avg. order value" value={inr(stats?.avgOrder ?? 0)} />
        <StatCard label="Pending shipments" value={String(stats?.pending ?? 0)} accent="#C17A54" hint="New + packed" />
      </div>

      {/* ── pipeline + at-a-glance ──────────── */}
      <div className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        {/* order pipeline */}
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-ink">Order pipeline</h2>
            <Link href="/admin/orders" className="text-sm text-clay hover:underline">Manage →</Link>
          </div>
          {(stats?.ordersCount ?? 0) === 0 ? (
            <p className="mt-6 text-sm text-mute">No orders yet — your first sale will show here.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {PIPELINE.map((p) => {
                const n = stats?.statusCounts[p.key] ?? 0;
                return (
                  <div key={p.key}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-medium text-ink">{p.label}</span>
                      <span className="text-stone">{n}</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-cream">
                      <div className="h-full rounded-full transition-all" style={{ width: `${(n / maxPipe) * 100}%`, background: p.color, minWidth: n > 0 ? "8px" : 0 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* at a glance */}
        <div className="card p-6">
          <h2 className="font-bold text-ink">At a glance</h2>
          <div className="mt-5 space-y-3">
            <GlanceRow label="Payment split" value={`${stats?.codCount ?? 0} COD · ${stats?.prepaidCount ?? 0} prepaid`} />
            <GlanceRow
              label="Reviews to approve"
              value={String(pendingReviews)}
              href="/admin/reviews"
              highlight={pendingReviews > 0}
            />
            <GlanceRow label="Newsletter subscribers" value={String(subscribers)} />
            <GlanceRow label="Delivered orders" value={String(stats?.deliveredCount ?? 0)} />
          </div>
        </div>
      </div>

      {/* ── recent orders ───────────────────── */}
      <div className="mt-6 card overflow-hidden">
        <div className="flex items-center justify-between p-6 pb-4">
          <h2 className="font-bold text-ink">Recent orders</h2>
          <Link href="/admin/orders" className="text-sm text-clay hover:underline">View all →</Link>
        </div>
        {(stats?.recentOrders.length ?? 0) === 0 ? (
          <div className="px-6 pb-6 text-sm text-mute">No orders yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-y border-line text-xs uppercase tracking-wide text-mute">
                <tr>
                  <th className="px-6 py-3 font-medium">Order</th>
                  <th className="px-6 py-3 font-medium">Customer</th>
                  <th className="px-6 py-3 font-medium">Category</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                  <th className="px-6 py-3 font-medium">Pay</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {stats?.recentOrders.map((o) => (
                  <tr key={o.id} className="border-b border-line transition-colors last:border-0 hover:bg-cream/50">
                    <td className="px-6 py-3 font-medium text-ink">{o.id}</td>
                    <td className="px-6 py-3 text-stone">
                      {o.customer_name}
                      <div className="text-xs text-mute">{o.city}</div>
                    </td>
                    <td className="px-6 py-3">{o.vibe && <VibeBadge vibe={o.vibe as VibeSlug} />}</td>
                    <td className="px-6 py-3 text-stone">
                      {o.placed_at
                        ? new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" }).format(new Date(o.placed_at))
                        : "—"}
                    </td>
                    <td className="px-6 py-3 font-semibold text-ink">{inr(o.amount)}</td>
                    <td className="px-6 py-3 text-xs uppercase text-stone">{o.payment}</td>
                    <td className="px-6 py-3"><StatusPill status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function GlanceRow({ label, value, href, highlight }: { label: string; value: string; href?: string; highlight?: boolean }) {
  const inner = (
    <div className={`flex items-center justify-between rounded-xl border border-line px-4 py-3 ${href ? "transition-colors hover:border-clay/40 hover:bg-cream/50" : ""}`}>
      <span className="text-sm text-stone">{label}</span>
      <span className={`text-sm font-bold ${highlight ? "text-clay" : "text-ink"}`}>
        {value}{highlight ? " →" : ""}
      </span>
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}
