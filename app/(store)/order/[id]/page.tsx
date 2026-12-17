import Link from "next/link";
import { Icon } from "@/components/icons";
import { LogoMark } from "@/components/Logo";
import { Sparkles } from "@/components/motion/Sparkles";
import { ReviewForm } from "@/components/ReviewForm";
import { supabaseConfigured } from "@/lib/supabase/admin";
import { getOrder, type DbOrder } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { buildProductRefMap, resolveProduct } from "@/lib/product-link";
import { inr } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const STEPS: { key: OrderStatus; title: string; text: string }[] = [
  { key: "new", title: "Order placed", text: "We've got it! A WhatsApp confirmation is on its way." },
  { key: "packed", title: "Hand-packing your surprise", text: "A real person is reading your note and matching your box." },
  { key: "shipped", title: "On its way", text: "Tracked delivery with a live link on WhatsApp." },
  { key: "delivered", title: "Unbox the feeling", text: "Tag @clueandcharm in your unboxing for a little surprise!" },
];
const ORDER: OrderStatus[] = ["new", "packed", "shipped", "delivered"];

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let order: DbOrder | null = null;
  if (supabaseConfigured()) {
    try {
      order = await getOrder(id);
    } catch {
      /* fall back */
    }
  }
  const status: OrderStatus = order?.status ?? "new";
  const found = !!order;
  const currentIndex = ORDER.indexOf(status);
  const { whatsapp } = await getSettings();
  const firstProduct = order?.order_items?.[0]?.name ?? "";
  const productRefs = await buildProductRefMap();

  return (
    <div className="vv-container py-16">
      <div className="mx-auto max-w-2xl">
        {/* header */}
        <div className="card tint relative overflow-hidden p-8 text-center md:p-12">
          <Sparkles />
          <LogoMark className="relative mx-auto h-16 w-16 animate-float" />
          <div className="relative">
            <span className="chip chip-accent mx-auto mt-5">
              <Icon.check width={14} height={14} />
              {status === "delivered" ? " delivered" : " order confirmed"}
            </span>
            <h1 className="mt-4 text-3xl font-bold text-ink sm:text-4xl">
              {status === "delivered" ? "Delivered — enjoy it 🤍" : "Yay — your surprise is locked in 🤍"}
            </h1>
            <p className="mt-3 text-stone">
              Order <span className="font-semibold text-ink">{id}</span>
              {order && <> · {inr(order.amount)}</>}. We&apos;ll keep you posted on WhatsApp, every step.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn btn-accent">
                <Icon.whatsapp width={18} height={18} /> Ask on WhatsApp
              </a>
              <Link href="/account" className="btn btn-ghost">My orders</Link>
            </div>
          </div>
        </div>

        {/* items + delivery */}
        {order && order.order_items.length > 0 && (
          <div className="card mt-8 p-6 md:p-8">
            <h2 className="text-lg font-bold text-ink">Order details</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {order.order_items.map((it) => {
                const ref = resolveProduct(it.name, productRefs);
                const row = (
                  <>
                    <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-cream text-clay">
                      {ref?.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={ref.image} alt={it.name ?? ""} className="h-full w-full object-cover" />
                      ) : (
                        <Icon.box width={24} height={24} />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold text-ink">{it.name} {it.qty > 1 && `× ${it.qty}`}</div>
                      {ref?.href && <span className="text-xs text-clay">View product →</span>}
                    </div>
                    <span className="shrink-0 font-medium text-ink">{inr(it.price * it.qty)}</span>
                  </>
                );
                return ref?.href ? (
                  <li key={it.id}>
                    <Link href={ref.href} className="flex items-center gap-3 rounded-xl p-1 transition-colors hover:bg-cream">
                      {row}
                    </Link>
                  </li>
                ) : (
                  <li key={it.id} className="flex items-center gap-3 p-1">{row}</li>
                );
              })}
              <li className="flex justify-between border-t border-line pt-3 font-bold text-ink">
                <span>Total {order.payment === "cod" ? "(Cash on Delivery)" : "(Paid)"}</span>
                <span>{inr(order.amount)}</span>
              </li>
            </ul>
            {(order.address || order.city) && (
              <div className="mt-4 rounded-lg bg-cream p-3 text-xs text-stone">
                <span className="font-semibold text-ink">Delivering to: </span>
                {[order.address, order.city, order.pincode].filter(Boolean).join(", ")}
              </div>
            )}
          </div>
        )}

        {/* status */}
        <div className="card mt-8 p-8">
          <h2 className="text-lg font-bold text-ink">Order status</h2>
          {!found && supabaseConfigured() && (
            <p className="mt-1 text-sm text-mute">Live tracking appears here once your order is in our system.</p>
          )}
          <ol className="mt-6 space-y-6">
            {STEPS.map((s, i) => {
              const done = i < currentIndex;
              const current = i === currentIndex;
              return (
                <li key={s.key} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <span className={`grid h-9 w-9 place-items-center rounded-full ${done || current ? "bg-ink text-cream" : "border border-line bg-paper text-mute"}`}>
                      {done ? <Icon.check width={16} height={16} /> : i + 1}
                    </span>
                    {i < STEPS.length - 1 && <span className="mt-1 h-10 w-px bg-line" />}
                  </div>
                  <div className="pb-1">
                    <div className={`font-semibold ${done || current ? "text-ink" : "text-stone"}`}>
                      {s.title}
                      {current && (
                        <span className="ml-2 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-clay">current</span>
                      )}
                    </div>
                    <p className="text-sm text-mute">{s.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* review this order */}
        {order && (
          <div className="mt-8">
            <h2 className="text-lg font-bold text-ink">
              {status === "delivered" ? "How was it? Leave a review" : "Rate your order"}
            </h2>
            <p className="mb-4 mt-1 text-sm text-stone">
              Share a few words and your photos or a video of this order 🤍
            </p>
            <ReviewForm
              orderId={id}
              product={firstProduct}
              defaultName={order.customer_name ?? ""}
              defaultEmail={order.email ?? ""}
            />
          </div>
        )}

        <div className="mt-8 text-center">
          <Link href="/" className="btn btn-ghost">Back to home</Link>
        </div>
      </div>
    </div>
  );
}
