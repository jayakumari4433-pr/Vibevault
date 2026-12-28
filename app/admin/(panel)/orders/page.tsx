import { getOrders, type DbOrder } from "@/lib/db";
import { supabaseConfigured } from "@/lib/supabase/admin";
import { buildProductRefMap, resolveProduct } from "@/lib/product-link";
import { PageHeader } from "@/components/admin/ui";
import { SetupBanner } from "@/components/admin/SetupBanner";
import { OrdersClient } from "@/components/admin/OrdersClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const configured = supabaseConfigured();
  let orders: DbOrder[] = [];
  let errored = false;
  if (configured) {
    try {
      orders = await getOrders();
    } catch {
      errored = true;
    }
  }

  // Resolve a thumbnail per order from its first line item's product.
  const refMap = await buildProductRefMap();
  const images: Record<string, string | null> = {};
  for (const o of orders) {
    const first = o.order_items?.[0];
    images[o.id] = resolveProduct(first?.name, refMap).image;
  }

  return (
    <div>
      <PageHeader title="Orders" sub="Real orders from checkout — change status, read each buyer's note." />
      {(!configured || errored) && <SetupBanner errored={errored} />}
      <OrdersClient orders={orders} images={images} />
    </div>
  );
}
