"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GitBranch, Plus, Trash2, ArrowDown, Sparkles } from "lucide-react";
import { PageHeader, CopyButton } from "@/components/ui";
import { optimizePrompt } from "@/lib/engine";

interface Step {
  id: string;
  name: string;
  prompt: string;
}

const PRESETS: { label: string; steps: string[] }[] = [
  { label: "Research → Summary → Rewrite", steps: ["Research the topic", "Summarize key findings", "Rewrite as polished content"] },
  { label: "Idea → Outline → Final", steps: ["Expand the idea", "Build a structured outline", "Write the final draft"] },
  { label: "Analyze → Strategy → Action", steps: ["Analyze the situation", "Form a strategy", "Produce an action plan"] },
  { label: "Input → Critique → Improve", steps: ["Process the input", "Critique it rigorously", "Produce an improved version"] },
];

const uid = () => `s_${Math.random().toString(36).slice(2, 8)}`;

export default function WorkflowPage() {
  const [steps, setSteps] = useState<Step[]>([
    { id: uid(), name: "Research", prompt: "Research {{topic}} and gather the key facts, sources, and contrasting views." },
    { id: uid(), name: "Summarize", prompt: "Summarize the research above into 5 crisp, non-redundant bullet points." },
    { id: uid(), name: "Rewrite", prompt: "Rewrite the summary as a polished, engaging {{format}} for {{audience}}." },
  ]);

  const add = () => setSteps((s) => [...s, { id: uid(), name: `Step ${s.length + 1}`, prompt: "" }]);
  const update = (id: string, patch: Partial<Step>) => setSteps((s) => s.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const remove = (id: string) => setSteps((s) => s.filter((x) => x.id !== id));
  const loadPreset = (p: { label: string; steps: string[] }) =>
    setSteps(p.steps.map((name) => ({ id: uid(), name, prompt: "" })));

  const exportChain = steps
    .map((s, i) => `## Step ${i + 1}: ${s.name}\n${s.prompt || "(empty)"}`)
    .join("\n\n---\n\n");

  return (
    <div>
      <PageHeader
        eyebrow="Workflow Builder"
        title="Chain prompts into multi-step systems"
        subtitle="Design pipelines where each prompt's output feeds the next — the backbone of advanced prompt engineering."
        actions={steps.length > 0 && <CopyButton text={exportChain} label="Export chain" />}
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button key={p.label} onClick={() => loadPreset(p)} className="chip hover:chip-active">{p.label}</button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-1">
          <AnimatePresence>
            {steps.map((s, i) => (
              <motion.div key={s.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}>
                <div className="panel p-5">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-accent to-accent-deep text-sm font-semibold text-white">
                      {i + 1}
                    </div>
                    <input
                      value={s.name}
                      onChange={(e) => update(s.id, { name: e.target.value })}
                      className="input flex-1 py-1.5 font-medium"
                    />
                    <button onClick={() => update(s.id, { prompt: optimizePrompt(s.prompt || s.name, "better") })} className="rounded-lg p-2 text-white/40 hover:bg-white/5 hover:text-cyanic" title="Optimize this step">
                      <Sparkles className="h-4 w-4" />
                    </button>
                    <button onClick={() => remove(s.id)} className="rounded-lg p-2 text-white/40 hover:bg-red-500/10 hover:text-red-400">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea
                    value={s.prompt}
                    onChange={(e) => update(s.id, { prompt: e.target.value })}
                    rows={3}
                    placeholder="Prompt for this step. Reference {{variables}} or the previous step's output…"
                    className="input resize-none text-[13px]"
                  />
                </div>
                {i < steps.length - 1 && (
                  <div className="flex justify-center py-1.5">
                    <ArrowDown className="h-4 w-4 text-white/25" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          <button onClick={add} className="btn-ghost mt-3 w-full justify-center border-dashed">
            <Plus className="h-4 w-4" /> Add step
          </button>
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <div className="panel p-5">
            <div className="mb-3 flex items-center gap-2 text-sm text-white/70">
              <GitBranch className="h-4 w-4 text-accent-soft" /> Pipeline
            </div>
            <p className="mb-4 text-xs leading-relaxed text-white/45">
              This {steps.length}-step chain runs sequentially. Each step receives the previous output as context — ideal for research, content, and automation systems.
            </p>
            <div className="space-y-1.5">
              {steps.map((s, i) => (
                <div key={s.id} className="flex items-center gap-2 text-xs text-white/60">
                  <span className="grid h-5 w-5 place-items-center rounded bg-white/[0.06] text-[10px]">{i + 1}</span>
                  <span className="truncate">{s.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
