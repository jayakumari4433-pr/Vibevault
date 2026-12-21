import { getManagedBoxes } from "@/lib/boxes";
import { PageHeader } from "@/components/admin/ui";
import { BoxesManager } from "@/components/admin/BoxesManager";

export const dynamic = "force-dynamic";

export default async function AdminCatalogPage() {
  const boxes = await getManagedBoxes();
  return (
    <div>
      <PageHeader
        title="Mystery Boxes"
        sub="Your products. Add a new box, edit any box, show/hide it on the storefront, or move it to trash."
      />
      <BoxesManager boxes={boxes} />
    </div>
  );
}
