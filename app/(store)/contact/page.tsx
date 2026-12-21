import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { PageHero } from "@/components/PageHero";
import { Icon } from "@/components/icons";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Get in touch with Clue & Charm — WhatsApp, email or Instagram. We reply within a day.",
};

function prettyPhone(digits: string) {
  // 918091737843 -> +91 80917 37843
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return `+${digits}`;
}

export default async function ContactPage() {
  const { whatsapp } = await getSettings();
  const methods = [
    {
      icon: "whatsapp" as const,
      label: "WhatsApp",
      value: prettyPhone(whatsapp),
      href: `https://wa.me/${whatsapp}`,
      hint: "Fastest way to reach us",
      tint: "linear-gradient(135deg, #25d366, #128c7e)",
    },
    {
      icon: "mail" as const,
      label: "Email",
      value: "hello@clueandcharm.com",
      href: "mailto:hello@clueandcharm.com",
      hint: "For orders & questions",
      tint: "linear-gradient(135deg, var(--color-clay), var(--color-clay-deep))",
    },
    {
      icon: "instagram" as const,
      label: "Instagram",
      value: "@clueandcharm",
      href: "https://instagram.com/clueandcharm.official/",
      hint: "DMs always open",
      tint: "linear-gradient(135deg, #f58529, #dd2a7b 55%, #8134af)",
    },
  ];

  return (
    <div className="overflow-hidden">
      <PageHero
        dark={false}
        image="/images/contact-hero.jpg"
        eyebrow="contact us"
        title={<>We&apos;d love to <span className="text-gradient">hear from you</span></>}
        subtitle="A question about an order, a custom request, or just a hello — reach us whichever way is easiest. A real person always replies."
      />

      <div className="vv-container py-16">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          {/* methods */}
          <div className="space-y-4">
            {methods.map((m) => {
              const I = Icon[m.icon];
              return (
                <a
                  key={m.label}
                  href={m.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card lift group flex items-center gap-4 p-5"
                >
                  <span
                    className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white shadow-[var(--shadow-soft)] ring-1 ring-white/20"
                    style={{ background: m.tint }}
                  >
                    <I width={26} height={26} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs uppercase tracking-wide text-mute">{m.hint}</span>
                    <span className="block font-display text-lg font-bold text-ink">{m.label}</span>
                    <span className="block truncate text-sm text-stone">{m.value}</span>
                  </span>
                  <span className="text-stone transition-all duration-200 group-hover:translate-x-1 group-hover:text-clay">
                    <Icon.arrow width={20} height={20} />
                  </span>
                </a>
              );
            })}

            {/* hours — warm tinted card */}
            <div className="card tint relative overflow-hidden p-6">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-paper text-clay shadow-sm">
                  <Icon.clock width={18} height={18} />
                </span>
                <h3 className="font-display text-lg font-bold text-ink">Our hours</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-stone">
                Mon–Sat, 10am–7pm IST. Messages sent after hours get a reply the
                next working day.
              </p>
              <p className="mt-3 flex items-center gap-2 text-sm font-medium text-ink">
                📍 Shipped with care from India — pan-India delivery.
              </p>
            </div>
          </div>

          {/* form */}
          <ContactForm />
        </div>

        {/* ── FAQ ─────────────────────────────────── */}
        <div className="mx-auto mt-20 max-w-3xl">
          <div className="text-center">
            <span className="eyebrow block">before you ask</span>
            <h2 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">Quick answers</h2>
            <div className="mx-auto mt-4 h-px w-20 bg-gradient-to-r from-transparent via-gold to-transparent" />
          </div>
          <div className="mt-8 space-y-3">
            {FAQS.map(([q, a]) => (
              <details key={q} className="card group p-5 [&_summary]:cursor-pointer">
                <summary className="flex items-center justify-between gap-4 font-semibold text-ink marker:content-['']">
                  {q}
                  <span className="shrink-0 text-clay transition-transform group-open:rotate-45 text-xl leading-none">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-stone">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const FAQS: [string, string][] = [
  ["How does a mystery box work?", "Pick a themed box, leave a little note about your style, and our team hand-packs 10–15 surprise jewellery pieces matched to you. You don't see the exact pieces until it arrives — that's the charm."],
  ["How long does delivery take?", "Orders are packed within 1–2 working days and delivered pan-India, usually within 4–7 days. You'll get a WhatsApp update at every step, with a live tracking link once it ships."],
  ["What are the payment options?", "UPI, cards and net banking (securely via Razorpay), plus Cash on Delivery. Free shipping on orders over ₹249."],
  ["Can I return a mystery box?", "Because every box is a hand-packed surprise, boxes aren't returnable. But if anything arrives damaged, send us one photo on WhatsApp and we'll make it right — no drama. 🤍"],
];
