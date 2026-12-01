"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import { setReviewStatusAction, deleteReviewAction } from "@/app/admin/review-actions";
import type { UserReview } from "@/lib/reviews-types";

const STATUS_CLS: Record<string, string> = {
  approved: "bg-emerald-100 text-emerald-700",
  hidden: "bg-cream text-mute",
  pending: "bg-amber-100 text-amber-700",
};

export function ReviewsManager({ reviews }: { reviews: UserReview[] }) {
  const router = useRouter();
  const [, start] = useTransition();
  const run = (fn: () => Promise<void>) => start(async () => { await fn(); router.refresh(); });

  if (reviews.length === 0) {
    return (
      <div className="card p-10 text-center">
        <p className="text-stone">No customer reviews yet. When someone submits one from their account, it&apos;ll appear here to approve.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {reviews.map((r) => (
        <div key={r.id} className="card p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex text-gold">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Icon.star key={i} width={14} height={14} />
                ))}
              </div>
              <span className="text-xs text-mute">{new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
            </div>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_CLS[r.status]}`}>
              {r.status === "approved" ? "Live" : r.status === "hidden" ? "Hidden" : "Pending"}
            </span>
          </div>

          {(r.product || r.orderId) && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-cream px-2.5 py-1 text-xs text-stone">
              <Icon.box width={12} height={12} /> {r.product || "Order"}{r.orderId ? ` · ${r.orderId}` : ""}
            </div>
          )}
          <p className="mt-3 text-sm text-ink">“{r.text}”</p>
          <div className="mt-2 text-xs text-mute">{r.name}{r.city ? ` · ${r.city}` : ""}{r.email ? ` · ${r.email}` : ""}</div>

          {r.media.length > 0 && (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {r.media.map((m, i) => (
                <a key={i} href={m.url} target="_blank" rel="noopener noreferrer" className="aspect-square overflow-hidden rounded-lg border border-line">
                  {m.type === "video" ? (
                    <video src={m.url} className="h-full w-full object-cover" muted />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.url} alt="" className="h-full w-full object-cover" />
                  )}
                </a>
              ))}
            </div>
          )}

          <div className="mt-4 flex gap-2">
            {r.status !== "approved" && (
              <button onClick={() => run(() => setReviewStatusAction(r.id, "approved"))} className="btn btn-accent h-9 flex-1 text-xs">
                <Icon.check width={14} height={14} /> Approve
              </button>
            )}
            {r.status !== "hidden" && (
              <button onClick={() => run(() => setReviewStatusAction(r.id, "hidden"))} className="btn btn-ghost h-9 flex-1 text-xs">Hide</button>
            )}
            <button onClick={() => { if (confirm("Delete this review?")) run(() => deleteReviewAction(r.id)); }} className="btn btn-ghost h-9 px-3 text-xs text-mute" aria-label="Delete">
              <Icon.trash width={14} height={14} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
