import Link from "next/link";
import { Logo } from "./Logo";
import { Icon } from "./icons";
import { FooterAccountLink } from "./FooterAccountLink";
import { getSettings } from "@/lib/settings";
import { MYSTERY_BOX } from "@/lib/box";
import { inr } from "@/lib/format";

export async function Footer() {
  const { whatsapp } = await getSettings();
  const waHref = `https://wa.me/${whatsapp}`;
  return (
    <footer className="border-t border-line surface-cream">
      <div className="vv-container grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-stone">
            Follow the clue, find the charm. India&apos;s feel-good mystery
            jewellery boxes — or name your own price, up to {inr(MYSTERY_BOX.maxPrice)}.
          </p>
          <div className="mt-5 flex gap-3">
            <a
              href="https://instagram.com/clueandcharm.official/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="rounded-full border border-line bg-paper p-2.5 text-ink hover:bg-cream"
            >
              <Icon.instagram />
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="rounded-full border border-line bg-paper p-2.5 text-ink hover:bg-cream"
            >
              <Icon.whatsapp />
            </a>
          </div>
        </div>

        <FooterCol
          title="Shop"
          links={[
            { href: "/", label: "The Mystery Box" },
            { href: "/products", label: "All products" },
            { href: "/reviews", label: "Reviews" },
          ]}
        />
        <FooterCol
          title="Company"
          links={[
            { href: "/about", label: "About & trust" },
            { href: "/blog", label: "Journal" },
            { href: "/contact", label: "Contact us" },
            { href: "/policies", label: "Policies" },
            { href: "/policies#returns", label: "No-returns, honestly" },
          ]}
        />
        <div>
          <h4 className="text-sm font-semibold text-ink">Help</h4>
          <ul className="mt-4 space-y-2.5">
            <li>
              <Link href="/contact" className="text-sm text-stone transition-colors hover:text-ink">Get in touch</Link>
            </li>
            <li>
              <a href={waHref} target="_blank" rel="noopener noreferrer" className="text-sm text-stone transition-colors hover:text-ink">WhatsApp us</a>
            </li>
            <FooterAccountLink />
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="vv-container flex flex-col items-center justify-between gap-2 py-6 text-xs text-mute sm:flex-row">
          <p>© {new Date().getFullYear()} Clue & Charm · Made with care in India 🇮🇳</p>
          <p>Secure payments by Razorpay · UPI · Cards · COD</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-ink">{title}</h4>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href + l.label}>
            <Link
              href={l.href}
              className="text-sm text-stone transition-colors hover:text-ink"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
