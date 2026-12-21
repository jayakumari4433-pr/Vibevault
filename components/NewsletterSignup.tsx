"use client";

import { useState } from "react";
import { Icon } from "./icons";

export function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [code, setCode] = useState("FIRST10");
  const [copied, setCopied] = useState(false);
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ok || state === "loading") return;
    setState("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error();
      if (data.code) setCode(data.code);
      setState("done");
    } catch {
      setState("error");
    }
  }

  function copyCode() {
    navigator.clipboard?.writeText(code).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      },
      () => {},
    );
  }

  if (state === "done") {
    return (
      <div className="mx-auto max-w-md text-center md:mx-0 md:text-left">
        <p className="inline-flex items-center gap-2 font-semibold text-white">
          <Icon.check width={18} height={18} className="text-gold" /> You&apos;re
          on the list!
        </p>
        <p className="mt-1 text-sm text-white/80">
          Here&apos;s your <strong className="text-white">10% off</strong> — use
          this code at checkout:
        </p>
        <button
          type="button"
          onClick={copyCode}
          className="mt-2 inline-flex items-center gap-2 rounded-lg border border-dashed border-white/50 bg-white/10 px-4 py-2 font-mono text-base font-bold tracking-widest text-white transition hover:bg-white/15"
          aria-label={`Copy code ${code}`}
        >
          {code}
          <span className="text-xs font-sans font-semibold text-gold">
            {copied ? "Copied!" : "Tap to copy"}
          </span>
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-md flex-col gap-2 sm:flex-row md:mx-0">
      <div className="flex-1">
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === "error") setState("idle");
          }}
          placeholder="your@email.com"
          className="field w-full"
          aria-label="Email for newsletter"
        />
        {state === "error" && (
          <p className="mt-1 text-xs text-white/80">
            Something went wrong — please try again.
          </p>
        )}
      </div>
      <button
        type="submit"
        disabled={!ok || state === "loading"}
        className="btn shrink-0 px-6 font-bold shadow-lg disabled:opacity-60"
        style={{ background: "linear-gradient(100deg, #f6d781, #e3b24a 55%, #c98f28)", color: "#4a1020" }}
      >
        {state === "loading" ? "…" : "Get 10% off"}
      </button>
    </form>
  );
}
