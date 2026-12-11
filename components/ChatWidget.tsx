"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "./icons";

type Msg = { from: "bot" | "user"; text: string; link?: { href: string; label: string } };

/** The helper's knowledge. Each entry has keywords (for typed questions) + a tappable label.
 *  When you're ready for AI, we route unmatched questions to Claude instead of the fallback. */
type Faq = { q: string; a: string; keywords: string[]; link?: { href: string; label: string } };

const FAQ: Faq[] = [
  {
    q: "How does the mystery box work? 🎁",
    a: "Pick a price — a tier from ₹149 to ₹4999, or name your own from ₹499 up to ₹30,000 — leave a little note, and we hand-pack a jewellery surprise matched to you. You don't choose the exact pieces — that's the charm! ✨",
    keywords: ["how it works", "how does", "work", "works", "mystery", "concept", "idea"],
  },
  {
    q: "How do I order? 🛍️",
    a: "Super easy! Open the Mystery Box, pick a price tier or name your own (₹499–₹30,000), add a little note, and checkout. Ready?",
    keywords: ["order", "buy", "purchase", "how to order", "place order", "buy now", "checkout", "get one"],
    link: { href: "/products", label: "Start shopping →" },
  },
  {
    q: "What will I get inside?",
    a: "It's a surprise 🤫 — we curate jewellery (rings, pendants, earrings & more) to suit your note and budget. We never reveal the exact pieces or quantity in advance.",
    keywords: ["inside", "what", "get", "contain", "contents", "receive", "items", "quantity", "pieces"],
  },
  {
    q: "How much does it cost? 💰",
    a: "Tiers are ₹149, ₹249, ₹399, ₹2499 and ₹4999 (our most exclusive). Prefer your own budget? Name any price from ₹499 to ₹30,000.",
    keywords: ["price", "cost", "much", "rupees", "expensive", "budget", "cheap", "range", "tier", "tiers"],
  },
  {
    q: "Shipping & delivery? 🚚",
    a: "Free shipping on orders over ₹249. We deliver across India, and Cash on Delivery is available.",
    keywords: ["shipping", "delivery", "deliver", "ship", "days", "arrive", "dispatch", "courier"],
  },
  {
    q: "Payment options? 💳",
    a: "UPI, cards and net banking (secure via Razorpay), plus Cash on Delivery.",
    keywords: ["payment", "pay", "cod", "cash", "upi", "card", "razorpay", "netbanking", "online"],
  },
  {
    q: "Do you have coupons? 🏷️",
    a: "Yes! Use code FIRST10 for 10% off your first order — add it in your cart or at checkout.",
    keywords: ["coupon", "code", "discount", "promo", "offer", "first10", "deal", "sale"],
  },
  {
    q: "Track my order 📦",
    a: "Head to My Account → My Orders to see live status and tracking.",
    keywords: ["track", "status", "tracking", "shipped", "dispatched", "delivered", "track my order", "my order", "where is my order"],
    link: { href: "/account", label: "Go to my orders →" },
  },
  {
    q: "Return policy?",
    a: "Every box is a hand-packed surprise, so mystery boxes aren't returnable. If anything arrives damaged, message us on WhatsApp and we'll make it right. 🤍",
    keywords: ["return", "refund", "exchange", "cancel", "returns", "policy", "damaged", "broken"],
  },
];

const GREETING = ["hi", "hello", "hey", "hii", "namaste", "yo", "hola"];
const THANKS = ["thanks", "thank", "thankyou", "ty", "great", "ok", "okay", "cool"];

/** Find the best-matching answer for free-typed text (keyword scoring, word-boundary aware). */
function matchFaq(text: string): Faq | "greeting" | "thanks" | null {
  const t = text.toLowerCase();
  const words = t.split(/[^a-z0-9₹]+/).filter(Boolean);
  const wordSet = new Set(words);
  if (words.some((w) => GREETING.includes(w))) return "greeting";
  if (words.some((w) => THANKS.includes(w))) return "thanks";

  let best: Faq | null = null;
  let bestScore = 0;
  for (const f of FAQ) {
    let score = 0;
    for (const k of f.keywords) {
      if (k.includes(" ")) {
        if (t.includes(k)) score += 2; // multi-word phrase = stronger signal
      } else if (wordSet.has(k)) {
        score += 1; // exact word, so "how" won't match "howi"
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = f;
    }
  }
  return bestScore > 0 ? best : null;
}

export function ChatWidget({ whatsapp }: { whatsapp?: string }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "bot", text: "Hi! 👋 I'm the Clue & Charm helper. Ask me anything, or tap a question below." },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const waHref = whatsapp ? `https://wa.me/${whatsapp}` : "/contact";

  // pick the mascot that matches the active colour theme
  const [theme, setTheme] = useState("wine");
  useEffect(() => {
    const read = () => setTheme(document.documentElement.getAttribute("data-theme") || "wine");
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);
  const mascotSrc =
    theme === "emerald"
      ? "/brand/bot-mascot-emerald.png"
      : theme === "amethyst"
        ? "/brand/bot-mascot-amethyst.png"
        : theme === "sapphire"
          ? "/brand/bot-mascot-sapphire.png"
          : "/brand/bot-mascot.png";

  useEffect(() => {
    if (open && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [msgs, open]);

  function botReply(userText: string): Msg {
    const t = userText.toLowerCase();
    const nums = (userText.match(/\d{3,}/g) ?? []).map(Number);
    const maxNum = nums.length ? Math.max(...nums) : 0;
    const wantsOrder = /\b(order|buy|purchase|price|budget|want|pay|spend|box)\b/.test(t);
    if (maxNum > 30000 && wantsOrder) {
      return {
        from: "bot",
        text: "The most you can spend is ₹30,000 per box 💝 — name any price up to that and we'll make it extra special. Ready to order?",
        link: { href: "/products", label: "Start shopping →" },
      };
    }

    const m = matchFaq(userText);
    if (m === "greeting") {
      return { from: "bot" as const, text: "Hello! 🤍 How can I help — the mystery box, pricing, shipping, or your order?" };
    }
    if (m === "thanks") {
      return { from: "bot" as const, text: "You're welcome! 💝 Anything else I can help with?" };
    }
    if (m) {
      return { from: "bot" as const, text: m.a, link: m.link };
    }
    return {
      from: "bot" as const,
      text: "Hmm, I'm not totally sure about that one 😊 — our team can help you directly on WhatsApp.",
    };
  }

  function send(text: string) {
    const clean = text.trim();
    if (!clean) return;
    setInput("");
    setMsgs((m) => [...m, { from: "user", text: clean }, botReply(clean)]);
  }

  function ask(item: Faq) {
    setMsgs((m) => [...m, { from: "user", text: item.q }, { from: "bot", text: item.a, link: item.link }]);
  }

  return (
    <>
      {/* launcher — floating mascot when closed, X circle when open */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close help chat" : "Open help chat"}
        aria-expanded={open}
        className="fixed bottom-5 right-5 z-50 transition-transform hover:-translate-y-0.5"
      >
        {open ? (
          <span
            className="grid h-14 w-14 place-items-center rounded-full text-white shadow-[var(--shadow-lift)] ring-2 ring-gold/60"
            style={{ background: "linear-gradient(135deg, var(--color-clay), var(--color-clay-deep))" }}
          >
            <Icon.close width={22} height={22} />
          </span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={mascotSrc}
            alt="Open help chat"
            className="h-20 w-20 animate-float object-contain"
            style={{ filter: "drop-shadow(0 8px 14px rgba(70,20,40,0.35))" }}
          />
        )}
      </button>

      {/* panel */}
      <div
        className={`fixed bottom-28 right-6 z-50 flex w-[92vw] max-w-md flex-col overflow-hidden rounded-2xl border border-line bg-paper shadow-[var(--shadow-lift)] transition-all duration-300 ${
          open ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
        style={{ maxHeight: "min(40rem, 85vh)" }}
        role="dialog"
        aria-label="Clue & Charm helper"
      >
        {/* header */}
        <div
          className="flex items-center gap-3 px-4 py-3 text-white"
          style={{ background: "linear-gradient(120deg, var(--color-clay-deep), var(--color-clay))" }}
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/90 ring-1 ring-white/40">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mascotSrc} alt="" className="h-9 w-9 object-contain" />
          </span>
          <div className="leading-tight">
            <div className="font-display text-base font-bold" style={{ color: "#fff" }}>Clue &amp; Charm Helper</div>
            <div className="text-xs text-white/80">Usually replies instantly</div>
          </div>
          <button onClick={() => setOpen(false)} aria-label="Close" className="ml-auto rounded-full p-1.5 hover:bg-white/15">
            <Icon.close width={18} height={18} />
          </button>
        </div>

        {/* messages */}
        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-cream/40 px-4 py-4">
          {msgs.map((m, i) => (
            <div key={i} className={m.from === "user" ? "flex justify-end" : "flex justify-start"}>
              <div
                className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm ${
                  m.from === "user"
                    ? "rounded-br-sm bg-clay text-white"
                    : "rounded-bl-sm border border-line bg-paper text-ink"
                }`}
              >
                {m.text}
                {m.link && (
                  <Link
                    href={m.link.href}
                    onClick={() => setOpen(false)}
                    className="mt-1.5 block font-semibold text-clay hover:underline"
                  >
                    {m.link.label}
                  </Link>
                )}
                {/* offer WhatsApp when the bot wasn't sure */}
                {m.from === "bot" && m.text.includes("not totally sure") && (
                  <a
                    href={waHref}
                    target={whatsapp ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1.5 font-semibold text-clay hover:underline"
                  >
                    <Icon.whatsapp width={15} height={15} /> Chat on WhatsApp →
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* quick replies */}
        <div className="border-t border-line bg-paper px-3 pt-3">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {FAQ.map((item) => (
              <button
                key={item.q}
                onClick={() => ask(item)}
                className="shrink-0 rounded-full border border-line bg-cream px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-clay hover:text-clay"
              >
                {item.q}
              </button>
            ))}
          </div>
        </div>

        {/* type-a-message input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-center gap-2 border-t border-line bg-paper p-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your question…"
            aria-label="Type your question"
            className="field flex-1"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            aria-label="Send"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white disabled:opacity-50"
            style={{ background: "linear-gradient(135deg, var(--color-clay), var(--color-clay-deep))" }}
          >
            <Icon.arrow width={18} height={18} />
          </button>
        </form>
      </div>
    </>
  );
}
