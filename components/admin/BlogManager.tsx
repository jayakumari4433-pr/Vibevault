"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import { Toggle } from "./Toggle";
import type { BlogPost } from "@/lib/blog";
import {
  createPostAction,
  updatePostAction,
  setPublishedAction,
  deletePostAction,
} from "@/app/admin/blog-actions";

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

type Draft = { title: string; excerpt: string; cover: string; body: string; published: boolean };
const empty: Draft = { title: "", excerpt: "", cover: "", body: "", published: true };

export function BlogManager({ posts }: { posts: BlogPost[] }) {
  const router = useRouter();
  const [, start] = useTransition();
  const run = (fn: () => Promise<void>) => start(async () => { await fn(); router.refresh(); });

  const [editing, setEditing] = useState<null | "new" | string>(null);
  const [draft, setDraft] = useState<Draft>(empty);
  const [busy, setBusy] = useState(false);

  function openNew() { setDraft(empty); setEditing("new"); }
  function openEdit(p: BlogPost) {
    setDraft({ title: p.title, excerpt: p.excerpt, cover: p.cover ?? "", body: p.body, published: p.published });
    setEditing(p.id);
  }
  function save() {
    const payload = { title: draft.title.trim(), excerpt: draft.excerpt.trim(), cover: draft.cover.trim() || undefined, body: draft.body, published: draft.published };
    if (!payload.title) return;
    run(() => (editing === "new" ? createPostAction(payload) : updatePostAction(editing!, payload)));
    setEditing(null);
  }

  if (editing) {
    return (
      <div className="card p-6">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h2 className="font-display text-xl font-bold text-ink">{editing === "new" ? "New post" : "Edit post"}</h2>
          <button onClick={() => setEditing(null)} className="text-sm font-medium text-stone hover:text-clay">Cancel</button>
        </div>
        <div className="mt-5 grid gap-4">
          <label className="block"><span className="text-sm font-medium text-stone">Title</span>
            <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="e.g. 5 ways to style your mystery box" className="field mt-1.5" /></label>

          <label className="block"><span className="text-sm font-medium text-stone">Excerpt (short summary)</span>
            <textarea value={draft.excerpt} onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })} rows={2} placeholder="One or two lines shown on the blog card & previews." className="field mt-1.5 resize-none" /></label>

          {/* cover */}
          <div>
            <span className="text-sm font-medium text-stone">Cover image</span>
            <div className="mt-1.5 flex items-center gap-3">
              <div className="grid h-16 w-24 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-cream text-mute">
                {draft.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={draft.cover} alt="" className="h-full w-full object-cover" />
                ) : <Icon.image width={20} height={20} />}
              </div>
              <div className="flex-1">
                <label className="btn btn-ghost h-9 cursor-pointer text-xs">
                  {busy ? "Uploading…" : "Upload image"}
                  <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                    const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
                    setBusy(true); const url = await uploadImage(f); setBusy(false);
                    if (url) setDraft((d) => ({ ...d, cover: url }));
                  }} />
                </label>
                <input value={draft.cover} onChange={(e) => setDraft({ ...draft, cover: e.target.value })} placeholder="…or paste an image path" className="field mt-2 text-sm" />
              </div>
            </div>
          </div>

          <label className="block"><span className="text-sm font-medium text-stone">Body</span>
            <textarea value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} rows={12} placeholder={"Write your post here.\n\nLeave a blank line between paragraphs.\n\n## Use two hashes for a heading"} className="field mt-1.5 resize-y font-mono text-sm" /></label>

          <label className="flex items-center gap-3 text-sm text-stone">
            <Toggle on={draft.published} onChange={(v) => setDraft({ ...draft, published: v })} label="Published" />
            {draft.published ? "Published (live on the blog)" : "Draft (hidden)"}
          </label>

          <button onClick={save} disabled={!draft.title.trim() || busy} className="btn btn-accent mt-2 h-11">
            {editing === "new" ? "Create post" : "Save changes"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <h2 className="text-lg font-bold text-ink">Posts ({posts.length})</h2>
        <button onClick={openNew} className="btn btn-accent h-9 px-4 text-sm"><Icon.sparkle width={15} height={15} /> New post</button>
      </div>
      {posts.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-line p-6 text-center text-stone">No posts yet. Write your first journal entry above.</p>
      ) : (
        <div className="mt-4 space-y-2">
          {posts.map((p) => (
            <div key={p.id} className="flex items-center gap-3 rounded-xl border border-line bg-paper p-3">
              <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-cream">
                {p.cover && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.cover} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold text-ink">{p.title}</div>
                <div className="text-xs text-stone">/blog/{p.slug}</div>
              </div>
              <button onClick={() => openEdit(p)} className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-clay hover:text-clay">Edit</button>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-medium ${p.published ? "text-emerald-600" : "text-mute"}`}>{p.published ? "Live" : "Draft"}</span>
                <Toggle on={p.published} onChange={(v) => run(() => setPublishedAction(p.id, v))} label="Published" />
              </div>
              <button onClick={() => { if (confirm(`Delete "${p.title}"?`)) run(() => deletePostAction(p.id)); }} className="text-mute hover:text-clay" aria-label="Delete post">
                <Icon.trash width={16} height={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
