/* Temporary logo-picker. Open http://localhost:3000/logo-options
   Modern "app-icon" style: gradient tile + gloss + clean glyph. Pick a number, I'll wire it in. */

type MarkProps = { className?: string };

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`g-${id}`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stopColor="var(--color-clay)" />
        <stop offset="100%" stopColor="var(--color-gold)" />
      </linearGradient>
      <linearGradient id={`gloss-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.38" />
        <stop offset="52%" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
    </defs>
  );
}

/* Wraps any white glyph in a glossy gradient squircle tile */
function Tile({ id, className = "", children }: { id: string; className?: string; children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 48 48" className={className} style={{ filter: "drop-shadow(0 6px 14px rgba(70,40,55,0.22))" }}>
      <Defs id={id} />
      <rect x="2" y="2" width="44" height="44" rx="13" fill={`url(#g-${id})`} />
      <g fill="#fff">{children}</g>
      <rect x="2" y="2" width="44" height="44" rx="13" fill={`url(#gloss-${id})`} />
    </svg>
  );
}

function MarkHeart({ className = "" }: MarkProps) {
  return (
    <Tile id="heart" className={className}>
      <path d="M24 34c-7.5-5-11-8.7-11-12.6 0-3 2.2-5 5-5 2 0 3.7 1.1 4.7 2.9 1-1.8 2.7-2.9 4.7-2.9 2.8 0 5 2 5 5C32.1 25.3 28.6 29 24 34Z" />
    </Tile>
  );
}

function MarkBow({ className = "" }: MarkProps) {
  return (
    <Tile id="bow" className={className}>
      <path d="M23 24 L13 18.5 Q10.5 17 10.5 20 L10.5 28 Q10.5 31 13 29.5 Z" />
      <path d="M25 24 L35 18.5 Q37.5 17 37.5 20 L37.5 28 Q37.5 31 35 29.5 Z" />
      <rect x="21" y="20" width="6" height="8" rx="2.6" />
    </Tile>
  );
}

function MarkSparkle({ className = "" }: MarkProps) {
  return (
    <Tile id="sparkle" className={className}>
      <path d="M24 11 c1.1 7.6 4.3 10.8 11.9 11.9 -7.6 1.1 -10.8 4.3 -11.9 11.9 -1.1 -7.6 -4.3 -10.8 -11.9 -11.9 7.6 -1.1 10.8 -4.3 11.9 -11.9 Z" />
      <path d="M34 11.5 l1 2.8 2.8 1 -2.8 1 -1 2.8 -1 -2.8 -2.8 -1 2.8 -1 Z" opacity="0.9" />
    </Tile>
  );
}

function MarkDaisy({ className = "" }: MarkProps) {
  return (
    <Tile id="daisy" className={className}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="24" cy="14" rx="4.4" ry="6.8" transform={`rotate(${a} 24 24)`} />
      ))}
      <circle cx="24" cy="24" r="4.4" fill="#fff" fillOpacity="0.55" />
    </Tile>
  );
}

function MarkStar({ className = "" }: MarkProps) {
  return (
    <Tile id="star" className={className}>
      <path d="M24 11 l3.8 8.1 8.9 1 -6.6 6 1.8 8.8 -7.9 -4.5 -7.9 4.5 1.8 -8.8 -6.6 -6 8.9 -1 Z" />
    </Tile>
  );
}

function MarkMono({ className = "" }: MarkProps) {
  return (
    <Tile id="mono" className={className}>
      <path d="M31 17 A10 10 0 1 0 31 31" fill="none" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" />
      <circle cx="31" cy="24" r="2.6" />
    </Tile>
  );
}

const OPTIONS = [
  { n: 1, name: "Heart", note: "soft + lovable", Mark: MarkHeart },
  { n: 2, name: "Bow 🎀", note: "girly, cute", Mark: MarkBow },
  { n: 3, name: "Sparkle", note: "charm / shine", Mark: MarkSparkle },
  { n: 4, name: "Daisy", note: "sweet, fresh", Mark: MarkDaisy },
  { n: 5, name: "Star", note: "playful, bright", Mark: MarkStar },
  { n: 6, name: "C monogram", note: "clean, grown-up", Mark: MarkMono },
];

export default function LogoOptionsPage() {
  return (
    <div style={{ background: "var(--color-sand)", minHeight: "100vh" }} className="px-6 py-14">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold text-ink">Modern logo tiles — tell me the number</h1>
        <p className="mt-2 text-stone">
          App-icon style: soft gradient, glossy shine, clean glyph. Each shows the mark big, then the
          full lockup for your navbar.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {OPTIONS.map(({ n, name, note, Mark }) => (
            <div key={n} className="card flex flex-col items-center gap-4 p-7 text-center">
              <Mark className="h-20 w-20" />
              <div>
                <div className="text-lg font-bold text-ink">
                  {n}. {name}
                </div>
                <div className="text-sm text-stone">{note}</div>
              </div>
              <div className="mt-1 inline-flex items-center gap-2.5 rounded-full border border-line bg-paper px-4 py-2">
                <Mark className="h-9 w-9" />
                <span className="font-display text-lg font-bold tracking-tight text-ink">
                  Clue &amp; <span className="text-gradient">Charm</span>
                </span>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-10 text-sm text-mute">
          These recolour with each pastel theme and stay razor-sharp at any size. Pick a number and
          I&apos;ll make it your real logo everywhere, then delete this page.
        </p>
      </div>
    </div>
  );
}
