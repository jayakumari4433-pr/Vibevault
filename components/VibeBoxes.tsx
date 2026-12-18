import Link from "next/link";
import { inr } from "@/lib/format";

/** Themed mystery boxes. Each has its own colour palette, emoji + item list.
 *  Add an `img` later (a themed photo) and it'll show above the gradient. */
export type VibeBox = {
  slug: string;
  name: string;
  emoji: string;
  desc: string;
  tagline: string;
  items: string[];
  price: number;
  from: string;
  to: string;
  deep: string;
  img?: string;
  char?: string;
  inside?: string;
  box?: string;
  gallery?: string[];
  types?: string;
  typeCards?: { img: string; label: string }[];
  heroImageLeft?: boolean;
  giftbox?: string;
};

export const VIBE_BOXES: VibeBox[] = [
  {
    slug: "beach", giftbox: "/images/vibe/beach-giftbox.jpg", char: "/images/vibe/beach-char.png", name: "Beach / Coastal", emoji: "🐚", desc: "Cowrie shells, starfish charms & turquoise.",
    tagline: "Sun-soaked, salty-sweet pieces made for vacation styling.",
    items: ["Cowrie shell anklet", "Starfish stud earrings", "Turquoise body chain", "Puka shell choker", "Gold toe ring", "Wave ring", "Shell-&-pearl bracelet", "Beaded ankle wrap"],
    price: 499, from: "#1fb6c9", deep: "#0e7b8c", to: "#e9d8a6", img: "/images/vibe/beach-hero.jpg",
    gallery: ["/images/vibe/beach-hero.jpg", "/images/vibe/beach.jpg"],
    inside: "/images/vibe/beach.jpg",
  },
  {
    slug: "mermaid", giftbox: "/images/vibe/mermaid-giftbox.jpg", char: "/images/vibe/mermaid-char.png", name: "Mermaid / Siren", emoji: "🧜‍♀️", desc: "Iridescent pearls & sea-glass drops.",
    tagline: "Deep-sea mythology in iridescent blues and silver.",
    items: ["Iridescent pearl drops", "Sea-glass pendant", "Fish-scale cuff", "Abalone shell ring", "Opal ear cuff", "Mother-of-pearl choker", "Aqua crystal anklet", "Scale-textured bangle"],
    price: 599, from: "#0f6f8a", deep: "#0d5c70", to: "#54c7c0", img: "/images/vibe/mermaid-hero.jpg",
    gallery: ["/images/vibe/mermaid-hero.jpg", "/images/vibe/mermaid.jpg"],
    inside: "/images/vibe/mermaid.jpg",
  },
  {
    slug: "fairycore", giftbox: "/images/vibe/fairycore-giftbox.jpg", char: "/images/vibe/fairycore-char.png", name: "Fairycore", emoji: "🦋", desc: "Butterflies, mushrooms & pastel gems.",
    tagline: "Whimsical enchanted-forest magic in soft pastels.",
    items: ["Butterfly ear climbers", "Mushroom charm necklace", "Pressed-leaf ring", "Pastel crystal pendant", "Vine ear cuff", "Fairy-wing earrings", "Moonstone ring", "Floral charm bracelet"],
    price: 599, from: "#6fae72", deep: "#8257a0", to: "#c79ad0", img: "/images/vibe/fairycore-hero.jpg",
    gallery: ["/images/vibe/fairycore-hero.jpg", "/images/vibe/fairycore.jpg"],
    inside: "/images/vibe/fairycore.jpg",
  },
  {
    slug: "coquette", giftbox: "/images/vibe/coquette-giftbox.jpg", char: "/images/vibe/coquette-char.png", name: "Coquette", emoji: "🎀", desc: "Satin bows, pearls & pink rhinestones.",
    tagline: "Dainty, balletcore romance tied up with bows.",
    items: ["Satin bow hair clip", "Pearl choker", "Heart locket necklace", "Pink rhinestone studs", "Lace cuff bracelet", "Ribbon ring", "Bow drop earrings", "Cameo brooch"],
    price: 499, from: "#e886a0", deep: "#c23f68", to: "#cf5f82", img: "/images/vibe/coquette-hero.jpg",
    gallery: ["/images/vibe/coquette-hero.jpg", "/images/vibe/coquette.jpg"],
    inside: "/images/vibe/coquette.jpg",
  },
  {
    slug: "celestial", giftbox: "/images/vibe/celestial-giftbox.jpg", char: "/images/vibe/celestial-char.png", name: "Celestial / Witchy", emoji: "🌙", desc: "Moons, zodiac medallions & amethyst.",
    tagline: "Written in the stars — moons, signs and midnight stones.",
    items: ["Crescent moon ring", "Zodiac medallion necklace", "Star ear cuff", "Amethyst drop earrings", "Sunburst pendant", "Constellation bracelet", "Tarot charm", "Moon-phase anklet"],
    price: 699, from: "#2d1b4e", deep: "#4a338a", to: "#6b4ca0", img: "/images/vibe/celestial-hero.jpg",
    gallery: ["/images/vibe/celestial-hero.jpg", "/images/vibe/celestial.jpg"],
    inside: "/images/vibe/celestial.jpg",
  },
  {
    slug: "dark-romance", giftbox: "/images/vibe/dark-romance-giftbox.jpg", name: "Dark Romance", emoji: "🥀", desc: "Blood-red crystals, roses & gunmetal.",
    tagline: "Gothic drama in blood red, black velvet and silver.",
    items: ["Blood-red crystal choker", "Gothic rose ring", "Bat pendant", "Black velvet bracelet", "Filigree ear cuff", "Garnet drop earrings", "Coffin charm necklace", "Dark signet ring"],
    price: 699, from: "#3a0a0a", deep: "#8b1414", to: "#8b1414", img: "/images/vibe/dr-hero.jpg", char: "/images/vibe/dark-romance-char.png", inside: "/images/vibe/dark-romance-inside.jpg", box: "/images/vibe/dark-romance-box.png",
    gallery: ["/images/vibe/dr-hero.jpg", "/images/vibe/dr-box.jpg", "/images/vibe/dr-jewels.jpg", "/images/vibe/dr-pendant.jpg", "/images/vibe/dr-rings.jpg", "/images/vibe/dr-earrings.jpg"],
    types: "/images/vibe/dr-types.jpg",
  },
  {
    slug: "boho", giftbox: "/images/vibe/boho-giftbox.jpg", char: "/images/vibe/boho-char.png", name: "Boho / Oxidized", emoji: "🪬", desc: "Jhumkas, tribal coins & oxidized silver.",
    tagline: "Earthy, free-spirited pieces in oxidized silver.",
    items: ["Oxidized jhumkas", "Tribal coin necklace", "Mirror-work ring", "Raw gemstone cuff", "Oxidized maang tikka", "Statement nose ring", "Layered coin anklet", "Boho ear chain"],
    price: 599, from: "#8a7a4c", deep: "#6a5a2e", to: "#495d4e", img: "/images/vibe/boho-hero.jpg",
    gallery: ["/images/vibe/boho-hero.jpg", "/images/vibe/boho.jpg"],
    inside: "/images/vibe/boho.jpg",
  },
  {
    slug: "cottagecore", giftbox: "/images/vibe/cottagecore-giftbox.jpg", char: "/images/vibe/cottagecore-char.png", name: "Cottagecore", emoji: "🌸", desc: "Pressed flowers, daisies & warm pearls.",
    tagline: "A botanical garden you can wear.",
    items: ["Pressed-flower pendant", "Cherry stud earrings", "Daisy chain bracelet", "Strawberry charm necklace", "Floral signet ring", "Honeybee brooch", "Pearl drop earrings", "Botanical ear cuff"],
    price: 549, from: "#7fa368", deep: "#9a4570", to: "#a65280", img: "/images/vibe/cottagecore-hero.jpg",
    gallery: ["/images/vibe/cottagecore-hero.jpg", "/images/vibe/cottagecore.jpg"],
    inside: "/images/vibe/cottagecore.jpg",
  },
  {
    slug: "royalcore", giftbox: "/images/vibe/royalcore-giftbox.jpg", char: "/images/vibe/royalcore-char.png", name: "Royalcore", emoji: "👑", desc: "Tiara rings, crystal drops & pearls.",
    tagline: "Bridgerton-worthy drama, fit for a duchess.",
    items: ["Tiara-style ring", "Crystal chandelier earrings", "Pearl choker", "Ornate gold brooch", "Cocktail statement ring", "Royal cuff bracelet", "Cameo pendant", "Crystal hair comb"],
    price: 899, from: "#1e3a8a", deep: "#1e3a8a", to: "#c6a02a", img: "/images/vibe/royalcore-hero.jpg",
    gallery: ["/images/vibe/royalcore-hero.jpg", "/images/vibe/royalcore.jpg"],
    inside: "/images/vibe/royalcore.jpg",
  },
  {
    slug: "mystic-nature", giftbox: "/images/vibe/mystic-nature-giftbox.jpg", char: "/images/vibe/mystic-nature-char.png", name: "Mystic Nature", emoji: "🌿", desc: "Pressed flowers, leaf charms & forest magic.",
    tagline: "Handcrafted jewellery and nature-inspired treasures, curated with a touch of magic.",
    items: ["Pressed-flower pendant", "Leaf-vine ring", "Butterfly earrings", "Mushroom charm bracelet", "Fern necklace", "Moss-agate ring", "Daisy ear studs", "Floral signet ring"],
    price: 1499, from: "#5c8a3a", deep: "#2f5a2a", to: "#a9cf7a",
    img: "/images/vibe/mystic-nature-hero.jpg",
    inside: "/images/vibe/mystic-nature-box.jpg",
    gallery: ["/images/vibe/mystic-nature-hero.jpg", "/images/vibe/mystic-nature-box.jpg", "/images/vibe/mn-necklace.jpg", "/images/vibe/mn-earrings.jpg", "/images/vibe/mn-ring.jpg", "/images/vibe/mn-bracelet.jpg"],
    typeCards: [
      { img: "/images/vibe/mn-necklace.jpg", label: "Necklaces" },
      { img: "/images/vibe/mn-earrings.jpg", label: "Earrings" },
      { img: "/images/vibe/mn-ring.jpg", label: "Rings" },
      { img: "/images/vibe/mn-bracelet.jpg", label: "Bracelets & Charms" },
    ],
    heroImageLeft: true,
  },
];

export function getVibe(slug: string): VibeBox | undefined {
  return VIBE_BOXES.find((v) => v.slug === slug);
}

export function VibeBoxes() {
  return (
    <section className="vv-container py-16">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-clay">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--color-gold)" }} />
          mystery box themes
        </span>
        <h2 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">Shop by vibe</h2>
        <p className="mt-3 text-stone">
          Pick the aesthetic — we hand-pack 10–15 surprise pieces to match. You&apos;ll never see
          what&apos;s inside until it arrives. ✨
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {VIBE_BOXES.map((v) => (
          <Link
            key={v.slug}
            href={`/vibe/${v.slug}`}
            className="lift group relative flex aspect-square flex-col justify-between overflow-hidden rounded-[var(--radius-soft)] p-4 text-white shadow-[var(--shadow-soft)]"
            style={{ background: `linear-gradient(150deg, ${v.from}, ${v.to})` }}
          >
            {v.img && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={v.img} alt={v.name} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/15" />
            <div className="relative">
              <span className="text-4xl drop-shadow-md">{v.emoji}</span>
            </div>
            <div className="relative">
              <h3 className="font-display text-lg font-bold leading-tight drop-shadow sm:text-xl">{v.name}</h3>
              <p className="mt-1 text-xs leading-snug text-white/85 sm:text-sm">{v.desc}</p>
              <div className="mt-2.5 flex items-center justify-between">
                <span className="text-base font-bold drop-shadow">from {inr(v.price)}</span>
                <span className="text-sm font-semibold text-white/90 transition-transform group-hover:translate-x-0.5">Shop →</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
