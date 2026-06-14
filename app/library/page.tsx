"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Copy, Trash2, Files, LibraryBig, Download } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { useSavedPrompts } from "@/lib/store";
import { MODELS } from "@/lib/models";

export default function LibraryPage() {
  const { items, ready, remove, duplicate } = useSavedPrompts();
  const [q, setQ] = useState("");
  const [collection, setCollection] = useState("All");

  const collections = useMemo(() => ["All", ...Array.from(new Set(items.map((i) => i.collection)))], [items]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return items.filter((p) => {
      const mc = collection === "All" || p.collection === collection;
      const mt = !term || p.title.toLowerCase().includes(term) || p.body.toLowerCase().includes(term) || p.tags.some((t) => t.includes(term));
      return mc && mt;
    });
  }, [items, q, collection]);

  const exportAll = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "prompt-library.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader
        eyebrow="My Library"
        title="Saved prompts & collections"
        subtitle="Everything you build, optimize, or save lives here — searchable, taggable, and exportable."
        actions={
          items.length > 0 && (
            <button onClick={exportAll} className="btn-ghost text-xs">
              <Download className="h-4 w-4" /> Export JSON
            </button>
          )
        }
      />

      {!ready ? null : items.length === 0 ? (
        <div className="panel flex flex-col items-center gap-3 py-20 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/[0.04]">
            <LibraryBig className="h-7 w-7 text-white/30" />
          </div>
          <p className="text-sm font-medium text-white/70">Your library is empty</p>
          <p className="max-w-xs text-xs text-white/40">Save prompts from the Builder, Optimizer, or Templates to organize them here.</p>
          <div className="mt-2 flex gap-2">
            <Link href="/builder" className="btn-primary text-xs">Build a prompt</Link>
            <Link href="/templates" className="btn-ghost text-xs">Browse templates</Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search saved prompts…" className="input pl-9" />
            </div>
            <div className="flex flex-wrap gap-2">
              {collections.map((c) => (
                <button key={c} onClick={() => setCollection(c)} className={`chip ${collection === c ? "chip-active" : ""}`}>{c}</button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {filtered.map((p) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="panel flex flex-col p-5"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="chip">{p.collection}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full" style={{ background: MODELS[p.model].accent }} />
                      {typeof p.scoreOverall === "number" && (
                        <span className="text-[11px] text-white/50">{p.scoreOverall}</span>
                      )}
                    </div>
                  </div>
                  <div className="line-clamp-1 font-medium text-white">{p.title}</div>
                  <pre className="codeblock mt-2 line-clamp-4 flex-1 text-[11.5px] text-white/45">{p.body}</pre>
                  <div className="mt-3 flex items-center gap-1 border-t border-white/[0.06] pt-3">
                    <button onClick={() => navigator.clipboard?.writeText(p.body)} className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] text-white/50 hover:bg-white/5 hover:text-white">
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </button>
                    <button onClick={() => duplicate(p.id)} className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] text-white/50 hover:bg-white/5 hover:text-white">
                      <Files className="h-3.5 w-3.5" /> Duplicate
                    </button>
                    <button onClick={() => remove(p.id)} className="ml-auto flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] text-white/50 hover:bg-red-500/10 hover:text-red-400">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </>
      )}
    </div>
  );
}
