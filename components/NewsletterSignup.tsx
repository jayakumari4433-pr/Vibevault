"use client";

import { useState } from "react";
import { Icon } from "./icons";

export function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ok) return;
    // demo — fire-and-forget; wire to a mailing list later
    fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Newsletter", email, message: "newsletter signup" }),
    }).catch(() => {});
    setDone(true);
  }

  if (done) {
    return (
      <p className="inline-flex items-center gap-2 font-semibold text-white">
        <Icon.check width={18} height={18} className="text-gold" /> You&apos;re on the list 🤍
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-md flex-col gap-2 sm:flex-row md:mx-0">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="your@email.com"
        className="field flex-1"
        aria-label="Email for newsletter"
      />
      <button
        type="submit"
        disabled={!ok}
        className="btn shrink-0 px-6 font-bold shadow-lg"
        style={{ background: "linear-gradient(100deg, #f6d781, #e3b24a 55%, #c98f28)", color: "#4a1020" }}
      >
        Get 10% off
      </button>
    </form>
  );
}
