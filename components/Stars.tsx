import { Icon } from "./icons";

export function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-gold" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Icon.star key={i} width={size} height={size} className={i < Math.round(rating) ? "text-gold" : "text-line"} />
      ))}
    </span>
  );
}
