import { redirect } from "next/navigation";

// The store now sells only the themed mystery boxes — send /products there.
export default function ProductsPage() {
  redirect("/category/mystery");
}
