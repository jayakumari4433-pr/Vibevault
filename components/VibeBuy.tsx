"use client";

import { useCart } from "@/lib/cart";
import { inr } from "@/lib/format";
import { Icon } from "./icons";

export function VibeBuy({
  slug,
  name,
  price,
  label,
  variant = "gold",
  color,
  image,
}: {
  slug: string;
  name: string;
  price: number;
  label?: string;
  variant?: "gold" | "deep";
  color?: string;
  image?: string;
}) {
  const { add, openCart } = useCart();

  function buy() {
    add({ productId: `vibe-${slug}-${price}`, type: "jewellery", name, price, qty: 1, category: name, image });
    openCart();
  }

  const style =
    variant === "deep"
      ? { background: color ?? "#8b1414", color: "#fff" }
      : { background: "linear-gradient(100deg, #f6d781, #e3b24a 55%, #c98f28)", color: "#4a1020" };

  return (
    <button onClick={buy} className="btn h-12 px-7 text-base font-bold shadow-lg" style={style}>
      {label ?? `Add to cart · ${inr(price)}`} <Icon.cart width={18} height={18} />
    </button>
  );
}
