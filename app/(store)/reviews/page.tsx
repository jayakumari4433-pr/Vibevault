import type { Metadata } from "next";
import Link from "next/link";
import { listApprovedReviews, averageRating } from "@/lib/reviews-store";
import { UserReviewCard } from "@/components/UserReviewCard";
import { Stars } from "@/components/Stars";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reviews",
  description: "Real reviews from Clue & Charm customers — with their photos and videos.",
};

export default async function ReviewsPage() {
  const approved = await listApprovedReviews();
  const avg = averageRating(approved);

  return (
    <div className="vv-container py-14">
      <div className="mx-auto max-w-2xl text-center">
        <span className="eyebrow">reviews</span>
        <h1 className="mt-2 text-4xl font-bold text-ink sm:text-5xl">Loved across India</h1>
        {approved.length > 0 ? (
          <div className="mt-4 inline-flex items-center gap-2 text-stone">
            <Stars rating={avg} size={20} /> <span className="font-bold text-ink">{avg} / 5</span> · {approved.length} review{approved.length === 1 ? "" : "s"}
          </div>
        ) : (
          <p className="mt-3 text-stone">Real words from real customers.</p>
        )}
      </div>

      {approved.length > 0 ? (
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {approved.map((r) => <UserReviewCard key={r.id} review={r} />)}
        </div>
      ) : (
        <div className="mx-auto mt-12 max-w-md rounded-[var(--radius-soft)] border border-dashed border-line p-10 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-cream text-clay">
            <Icon.star width={26} height={26} />
          </div>
          <h2 className="mt-4 text-xl font-bold text-ink">No reviews yet</h2>
          <p className="mt-2 text-stone">
            Be the first to share your Clue &amp; Charm experience. Bought a box?
            Add your review from the order page.
          </p>
          <Link href="/account" className="btn btn-accent mt-5">My orders</Link>
        </div>
      )}
    </div>
  );
}
