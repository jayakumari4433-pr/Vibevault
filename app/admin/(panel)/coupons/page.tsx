import { listCoupons } from "@/lib/coupons";
import { PageHeader } from "@/components/admin/ui";
import { CouponsManager } from "@/components/admin/CouponsManager";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const coupons = await listCoupons();
  return (
    <div>
      <PageHeader title="Coupons & Offers" sub="Create discount codes customers use at checkout." />
      <CouponsManager coupons={coupons} />
    </div>
  );
}
