"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Save, Check, Copy, X } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { TEMPLATES } from "@/lib/templates";
import { MODELS } from "@/lib/models";
import { Template } from "@/lib/types";
import { useSavedPrompts } from "@/lib/store";

export default function TemplatesPage() {
  const { save } = useSavedPrompts();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("All");
  const [open, setOpen] = useState<Template | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const categories = useMemo(() => ["All", ...Array.from(new Set(TEMPLATES.map((t) => t.category)))], []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return TEMPLATES.filter((t) => {
      const matchCat = cat === "All" || t.category === cat;
      const matchTerm =
        !term ||
        t.title.toLowerCase().includes(term) ||
        t.summary.toLowerCase().includes(term) ||
        t.tags.some((tag) => tag.includes(term));
      return matchCat && matchTerm;
    });
  }, [q, cat]);

  const saveTpl = (t: Template) => {
    save({ title: t.title, body: t.body, model: t.model, tags: t.tags, collection: t.category });
    setSavedId(t.id);
    setTimeout(() => setSavedId(null), 1600);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Template Library"
        title="Reusable prompts for every workflow"
        subtitle="16 production-ready templates with variables. Search, preview, and save to your library."
      />

      <div className="mb-5 flex flex-col gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search templates…" className="input pl-9" />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`chip ${cat === c ? "chip-active" : ""}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="panel py-16 text-center text-sm text-white/40">No templates match your search.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t, i) => (
            <motion.button
              key={t.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.3) }}
              onClick={() => setOpen(t)}
              className="panel group flex flex-col p-5 text-left transition-all hover:border-accent/30 hover:shadow-glow"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="chip">{t.category}</span>
                <span className="h-2 w-2 rounded-full" style={{ background: MODELS[t.model].accent }} />
              </div>
              <div className="font-medium text-white">{t.title}</div>
              <p className="mt-1 flex-1 text-sm text-white/45">{t.summary}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {t.tags.slice(0, 3).map((tag) => (
                  <span key={tag} className="text-[11px] text-white/35">#{tag}</span>
                ))}
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {/* Preview modal */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)} className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-2xl -translate-x-1/2 -translate-y-1/2"
            >
              <div className="panel overflow-hidden">
                <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
                  <div>
                    <div className="text-base font-semibold text-white">{open.title}</div>
                    <div className="text-xs text-white/40">{open.category} · {MODELS[open.model].name}</div>
                  </div>
                  <button onClick={() => setOpen(null)} className="rounded-lg p-2 text-white/50 hover:bg-white/5">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="max-h-[50vh] overflow-auto p-5">
                  <pre className="codeblock text-white/85">{open.body}</pre>
                </div>
                <div className="flex justify-end gap-2 border-t border-white/[0.06] px-5 py-4">
                  <button onClick={() => navigator.clipboard?.writeText(open.body)} className="btn-ghost text-xs">
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </button>
                  <button onClick={() => saveTpl(open)} className="btn-primary text-xs">
                    {savedId === open.id ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
                    {savedId === open.id ? "Saved" : "Save to library"}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
