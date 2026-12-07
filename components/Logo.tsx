export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/brand/logo-emblem.png"
      alt="Clue & Charm"
      className={`${className} rounded-xl object-cover shadow-sm ring-1 ring-line`}
    />
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className="h-10 w-10" />
      <span className="font-display text-2xl font-bold text-ink">
        Clue <span className="text-gradient">&amp; Charm</span>
      </span>
    </span>
  );
}
