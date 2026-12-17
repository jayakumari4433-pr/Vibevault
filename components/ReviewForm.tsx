"use client";

import { useRef, useState } from "react";
import { Icon } from "./icons";

export function ReviewForm({
  defaultName = "",
  defaultEmail = "",
  orderId = "",
  product = "",
}: {
  defaultName?: string;
  defaultEmail?: string;
  orderId?: string;
  product?: string;
}) {
  const [name, setName] = useState(defaultName);
  const [city, setCity] = useState("");
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<{ url: string; video: boolean }[]>([]);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []).slice(0, 4);
    setFiles(picked);
    setPreviews(picked.map((f) => ({ url: URL.createObjectURL(f), video: f.type.startsWith("video/") })));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (name.trim().length < 2 || text.trim().length < 3) {
      setErr("Add your name and a few words about your experience.");
      return;
    }
    setSending(true);
    const fd = new FormData();
    fd.set("name", name);
    fd.set("email", defaultEmail);
    fd.set("city", city);
    fd.set("rating", String(rating));
    fd.set("text", text);
    fd.set("orderId", orderId);
    fd.set("product", product);
    files.forEach((f) => fd.append("media", f));
    try {
      const r = await fetch("/api/review", { method: "POST", body: fd });
      const d = await r.json();
      if (d.ok) setDone(true);
      else setErr(d.error || "Couldn't submit. Try again.");
    } catch {
      setErr("Couldn't submit. Try again.");
    }
    setSending(false);
  }

  if (done) {
    return (
      <div className="card p-8 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-cream text-clay">
          <Icon.check width={26} height={26} />
        </div>
        <h3 className="mt-4 flex items-center justify-center gap-2 text-xl font-bold text-ink">Thank you <Icon.heart width={18} height={18} className="text-clay" /></h3>
        <p className="mt-2 text-stone">
          Your review was sent! It&apos;ll appear on the site once our team approves it.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-6">
      <h2 className="text-lg font-bold text-ink">Write a review</h2>

      {/* stars */}
      <div>
        <span className="text-sm font-medium text-stone">Your rating</span>
        <div className="mt-1.5 flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(0)}
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
            >
              <Icon.star width={26} height={26} className={(hover || rating) >= n ? "text-gold" : "text-line"} />
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-stone">Your name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className="field mt-1.5" placeholder="Your name" />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-stone">City (optional)</span>
          <input value={city} onChange={(e) => setCity(e.target.value)} className="field mt-1.5" placeholder="e.g. Mumbai" />
        </label>
      </div>

      <label className="block">
        <span className="text-sm font-medium text-stone">Your review</span>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} className="field mt-1.5 resize-none" placeholder="What did you think? What arrived? How did it feel? ✨" />
      </label>

      {/* media upload */}
      <div>
        <span className="text-sm font-medium text-stone">Add photos or a video (optional)</span>
        <input ref={inputRef} type="file" accept="image/*,video/*" multiple className="hidden" onChange={onPick} />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-1.5 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-cream py-4 text-sm font-medium text-stone hover:text-ink"
        >
          <Icon.image width={18} height={18} /> Choose photos / video
        </button>
        {previews.length > 0 && (
          <div className="mt-3 grid grid-cols-4 gap-2">
            {previews.map((p, i) => (
              <div key={i} className="aspect-square overflow-hidden rounded-lg border border-line">
                {p.video ? (
                  <video src={p.url} className="h-full w-full object-cover" muted />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.url} alt="" className="h-full w-full object-cover" />
                )}
              </div>
            ))}
          </div>
        )}
        <p className="mt-1 text-xs text-mute">Up to 4 files · photos to 6MB, video to 30MB.</p>
      </div>

      {err && <p className="text-sm text-clay">{err}</p>}

      <button type="submit" disabled={sending} className="btn btn-accent h-12 w-full text-base">
        {sending ? "Sending…" : "Submit review"}
      </button>
    </form>
  );
}
