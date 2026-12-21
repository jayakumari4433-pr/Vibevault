"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { inr } from "@/lib/format";
import { Icon } from "@/components/icons";
import { Toggle } from "./Toggle";
import type { Box } from "@/lib/boxes";
import {
  createBoxAction,
  updateBoxAction,
  setBoxVisibleAction,
  trashBoxAction,
  recoverBoxAction,
  deleteBoxAction,
} from "@/app/admin/box-actions";

async function uploadImage(file: File): Promise<string | null> {
  const fd = new FormData();
  fd.append("file", file);
  try {
    const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const d = await r.json();
    return d.ok ? (d.url as string) : null;
  } catch {
    return null;
  }
}

type Draft = {
  name: string;
  price: string;
  tagline: string;
  desc: string;
  img: string;
  items: string;
  from: string;
  to: string;
  deep: string;
};

const emptyDraft: Draft = {
  name: "", price: "", tagline: "", desc: "", img: "",
  items: "", from: "#7d1a35", to: "#bf912f", deep: "#5f1127",
};

function toDraft(b: Box): Draft {
  return {
    name: b.name, price: String(b.price),
    tagline: b.tagline ?? "", desc: b.desc ?? "", img: b.img ?? "",
    items: (b.items ?? []).join("\n"),
    from: b.from ?? "#7d1a35", to: b.to ?? "#bf912f", deep: b.deep ?? "#5f1127",
  };
}

export function BoxesManager({ boxes }: { boxes: Box[] }) {
  const router = useRouter();
  const [, start] = useTransition();
  const run = (fn: () => Promise<void>) => start(async () => { await fn(); router.refresh(); });

  // editing: null = list, "new" = creating, slug = editing that box
  const [editing, setEditing] = useState<null | "new" | string>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [busy, setBusy] = useState(false);

  const active = boxes.filter((b) => b.status !== "trashed");
  const trashed = boxes.filter((b) => b.status === "trashed");

  function openNew() { setDraft(emptyDraft); setEditing("new"); }
  function openEdit(b: Box) { setDraft(toDraft(b)); setEditing(b.slug); }

  function save() {
    const payload = {
      name: draft.name.trim(),
      price: Number(draft.price) || 0,
      tagline: draft.tagline.trim(),
      desc: draft.desc.trim(),
      img: draft.img.trim() || undefined,
      items: draft.items.split("\n").map((s) => s.trim()).filter(Boolean),
      from: draft.from, to: draft.to, deep: draft.deep,
    };
    if (!payload.name) return;
    const slug = editing;
    run(() => (slug === "new" ? createBoxAction(payload) : updateBoxAction(slug!, payload)));
    setEditing(null);
  }

  // ── editor form ──
  if (editing) {
    return (
      <div className="card p-6">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h2 className="font-display text-xl font-bold text-ink">{editing === "new" ? "Add a new box" : "Edit box"}</h2>
          <button onClick={() => setEditing(null)} className="text-sm font-medium text-stone hover:text-clay">Cancel</button>
        </div>

        <div className="mt-5 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
            <label className="block"><span className="text-sm font-medium text-stone">Name</span>
              <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="e.g. Winter Frost" className="field mt-1.5" /></label>
            <label className="block"><span className="text-sm font-medium text-stone">Price (₹)</span>
              <input value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} inputMode="numeric" placeholder="599" className="field mt-1.5" /></label>
          </div>

          <label className="block"><span className="text-sm font-medium text-stone">Tagline (short)</span>
            <input value={draft.tagline} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })} placeholder="Frosted charms & icy blues." className="field mt-1.5" /></label>

          <label className="block"><span className="text-sm font-medium text-stone">Description</span>
            <textarea value={draft.desc} onChange={(e) => setDraft({ ...draft, desc: e.target.value })} rows={2} placeholder="A short description shown on the card & product page." className="field mt-1.5 resize-none" /></label>

          {/* hero image */}
          <div>
            <span className="text-sm font-medium text-stone">Hero image</span>
            <div className="mt-1.5 flex items-center gap-3">
              <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-cream text-mute">
                {draft.img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={draft.img} alt="" className="h-full w-full object-cover" />
                ) : <Icon.image width={20} height={20} />}
              </div>
              <div className="flex-1">
                <label className="btn btn-ghost h-9 cursor-pointer text-xs">
                  {busy ? "Uploading…" : "Upload image"}
                  <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                    const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
                    setBusy(true); const url = await uploadImage(f); setBusy(false);
                    if (url) setDraft((d) => ({ ...d, img: url }));
                  }} />
                </label>
                <input value={draft.img} onChange={(e) => setDraft({ ...draft, img: e.target.value })} placeholder="…or paste a path e.g. /images/vibe/beach-hero.jpg" className="field mt-2 text-sm" />
              </div>
            </div>
          </div>

          <label className="block"><span className="text-sm font-medium text-stone">What&apos;s inside (one item per line)</span>
            <textarea value={draft.items} onChange={(e) => setDraft({ ...draft, items: e.target.value })} rows={4} placeholder={"Pendant\nRing\nEarrings\nCharm"} className="field mt-1.5 resize-none" /></label>

          {/* colours */}
          <div>
            <span className="text-sm font-medium text-stone">Theme colours (card gradient &amp; accents)</span>
            <div className="mt-2 flex flex-wrap gap-4">
              {([["from", "Light"], ["to", "Gold/Light"], ["deep", "Deep"]] as const).map(([k, label]) => (
                <label key={k} className="flex items-center gap-2 text-xs text-stone">
                  <input type="color" value={draft[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} className="h-9 w-12 cursor-pointer rounded border border-line bg-paper" />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <button onClick={save} disabled={!draft.name.trim() || busy} className="btn btn-accent mt-2 h-11">
            {editing === "new" ? "Create box" : "Save changes"}
          </button>
        </div>
      </div>
    );
  }

  // ── list view ──
  return (
    <div className="space-y-6">
      <div className="card p-5">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h2 className="text-lg font-bold text-ink">Mystery boxes ({active.length})</h2>
          <button onClick={openNew} className="btn btn-accent h-9 px-4 text-sm">
            <Icon.sparkle width={15} height={15} /> Add new box
          </button>
        </div>
        <div className="mt-4 space-y-2">
          {active.map((b) => (
            <div key={b.slug} className="flex items-center gap-3 rounded-xl border border-line bg-paper p-3">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-cream">
                {b.img && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={b.img} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold text-ink">{b.name} Mystery Box</div>
                <div className="text-xs text-stone">from {inr(b.price)} · /vibe/{b.slug}</div>
              </div>
              <button onClick={() => openEdit(b)} className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-clay hover:text-clay">
                Edit
              </button>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-medium ${b.status === "visible" ? "text-emerald-600" : "text-mute"}`}>
                  {b.status === "visible" ? "Shown" : "Hidden"}
                </span>
                <Toggle on={b.status === "visible"} onChange={(show) => run(() => setBoxVisibleAction(b.slug, show))} label={`Show ${b.name}`} />
              </div>
              <button onClick={() => { if (confirm(`Move "${b.name} Mystery Box" to trash?`)) run(() => trashBoxAction(b.slug)); }}
                className="rounded-lg border border-line p-2 text-mute transition-colors hover:border-clay hover:text-clay" aria-label="Move to trash" title="Move to trash">
                <Icon.trash width={16} height={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {trashed.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center gap-2 border-b border-line pb-3">
            <Icon.trash width={16} height={16} className="text-clay" />
            <h2 className="text-lg font-bold text-ink">Trash ({trashed.length})</h2>
            <span className="ml-auto text-xs text-mute">Recover, or delete permanently.</span>
          </div>
          <div className="mt-4 space-y-2">
            {trashed.map((b) => (
              <div key={b.slug} className="flex items-center gap-3 rounded-xl border border-line bg-cream/50 p-3">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-cream opacity-60">
                  {b.img && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.img} alt="" className="h-full w-full object-cover grayscale" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold text-stone line-through">{b.name} Mystery Box</div>
                  <div className="text-xs text-mute">in trash</div>
                </div>
                <button onClick={() => run(() => recoverBoxAction(b.slug))} className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-clay hover:text-clay">
                  Recover
                </button>
                <button onClick={() => { if (confirm(`Delete "${b.name} Mystery Box" PERMANENTLY? This cannot be undone.`)) run(() => deleteBoxAction(b.slug)); }}
                  className="rounded-full bg-clay px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90">
                  Delete permanently
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
