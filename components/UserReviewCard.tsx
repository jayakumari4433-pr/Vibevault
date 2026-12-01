import { Icon } from "./icons";
import type { UserReview } from "@/lib/reviews-types";

export function UserReviewCard({ review }: { review: UserReview }) {
  return (
    <figure className="card flex h-full flex-col p-6">
      <div className="flex items-center gap-1 text-gold">
        {Array.from({ length: 5 }).map((_, i) => (
          <Icon.star key={i} width={16} height={16} className={i < review.rating ? "text-gold" : "text-line"} />
        ))}
      </div>

      {review.media.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-2">
          {review.media.slice(0, 3).map((m, i) => (
            <div key={i} className="aspect-square overflow-hidden rounded-lg border border-line">
              {m.type === "video" ? (
                <video src={m.url} className="h-full w-full object-cover" muted loop playsInline autoPlay />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.url} alt="" className="h-full w-full object-cover" />
              )}
            </div>
          ))}
        </div>
      )}

      <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink">“{review.text}”</blockquote>
      <figcaption className="mt-5 flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-ink">{review.name}</div>
          {review.city && <div className="text-xs text-mute">{review.city}</div>}
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-[11px] font-semibold text-sage-deep">
          <Icon.check width={12} height={12} /> Verified
        </span>
      </figcaption>
    </figure>
  );
}
