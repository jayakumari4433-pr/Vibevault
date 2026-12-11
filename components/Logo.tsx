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
    <span className={`inline-flex items-center gap-2 sm:gap-2.5 ${className}`}>
      <LogoMark className="h-9 w-9 sm:h-10 sm:w-10" />
      <span className="whitespace-nowrap font-display text-lg font-bold text-ink sm:text-2xl">
        Clue <span className="text-gradient">&amp; Charm</span>
      </span>
    </span>
  );
}
