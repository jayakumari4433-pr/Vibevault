"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import { inr } from "@/lib/format";
import { Icon } from "./icons";
import { WishlistButton } from "./WishlistButton";
import type { CatalogProduct } from "@/lib/catalog-types";

export function ProductBuy({ product }: { product: CatalogProduct }) {
  const { add } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);

  function addToCart(go: boolean) {
    add({ productId: product.id, type: "jewellery", name: product.name, price: product.price, qty: 1, image: product.image });
    if (go) { router.push("/cart"); return; }
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <button onClick={() => addToCart(true)} className="btn btn-accent h-12 flex-1 text-base">
        Buy now · {inr(product.price)}
      </button>
      <button onClick={() => addToCart(false)} className="btn btn-ghost h-12 flex-1 text-base">
        {added ? (<><Icon.check width={18} height={18} /> Added</>) : "Add to cart"}
      </button>
      <WishlistButton
        size={48}
        item={{
          id: product.id,
          productId: product.id,
          name: product.name,
          price: product.price,
          href: `/product/${product.id}`,
          image: product.image,
          type: "jewellery",
          category: product.name,
        }}
      />
    </div>
  );
}
