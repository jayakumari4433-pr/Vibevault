import { listReviews } from "@/lib/reviews-store";
import { PageHeader } from "@/components/admin/ui";
import { ReviewsManager } from "@/components/admin/ReviewsManager";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await listReviews();
  const pending = reviews.filter((r) => r.status === "pending").length;
  return (
    <div>
      <PageHeader
        title="Reviews / UGC"
        sub="Approve customer reviews (with their photos & videos) to show them on the storefront."
        action={<span className="rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-sm font-semibold text-clay">{pending} pending</span>}
      />
      <ReviewsManager reviews={reviews} />
    </div>
  );
}
