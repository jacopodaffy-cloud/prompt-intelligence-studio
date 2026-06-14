"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Wand2, Save, RefreshCw, Check } from "lucide-react";
import { PageHeader, CodePanel } from "@/components/ui";
import { ModelPicker } from "@/components/ModelPicker";
import { generatePrompt } from "@/lib/engine";
import { BuilderInput, Creativity, Detail, ModelId } from "@/lib/types";
import { useSavedPrompts } from "@/lib/store";
import { analyzePrompt } from "@/lib/engine";

const CREATIVITY: { value: Creativity; label: string }[] = [
  { value: "precise", label: "Precise" },
  { value: "balanced", label: "Balanced" },
  { value: "creative", label: "Creative" },
  { value: "experimental", label: "Experimental" },
];

const DETAIL: { value: Detail; label: string }[] = [
  { value: "concise", label: "Concise" },
  { value: "standard", label: "Standard" },
  { value: "detailed", label: "Detailed" },
  { value: "exhaustive", label: "Exhaustive" },
];

function Pills<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o.value} onClick={() => onChange(o.value)} className={`chip ${value === o.value ? "chip-active" : ""}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function BuilderPage() {
  const { save } = useSavedPrompts();
  const [saved, setSaved] = useState(false);
  const [input, setInput] = useState<BuilderInput>({
    goal: "",
    audience: "",
    tone: "",
    format: "",
    model: "chatgpt",
    creativity: "balanced",
    detail: "standard",
    language: "English",
    constraints: "",
    examples: "",
    context: "",
    workflow: "",
  });

  const output = useMemo(() => (input.goal.trim() ? generatePrompt(input) : ""), [input]);
  const score = useMemo(() => (output ? analyzePrompt(output, input.model).scores.overall : 0), [output, input.model]);

  const set = <K extends keyof BuilderInput>(k: K, v: BuilderInput[K]) => setInput((p) => ({ ...p, [k]: v }));

  const onSave = () => {
    if (!output) return;
    save({
      title: input.goal.slice(0, 60) || "Untitled prompt",
      body: output,
      model: input.model,
      tags: ["builder"],
      collection: "Builder",
      scoreOverall: score,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Prompt Builder"
        title="Build a prompt from an idea"
        subtitle="Describe your goal and tune the controls. The engine assembles a structured, model-aware prompt in real time."
      />

      <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
        {/* Form */}
        <div className="panel space-y-5 p-6">
          <div>
            <label className="label">Goal or task *</label>
            <textarea
              value={input.goal}
              onChange={(e) => set("goal", e.target.value)}
              rows={3}
              placeholder="e.g. Write a launch announcement for our new analytics dashboard"
              className="input resize-none"
            />
          </div>

          <div>
            <label className="label">Target model</label>
            <ModelPicker value={input.model} onChange={(m: ModelId) => set("model", m)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Audience</label>
              <input value={input.audience} onChange={(e) => set("audience", e.target.value)} placeholder="e.g. SaaS founders" className="input" />
            </div>
            <div>
              <label className="label">Tone of voice</label>
              <input value={input.tone} onChange={(e) => set("tone", e.target.value)} placeholder="e.g. confident, warm" className="input" />
            </div>
            <div>
              <label className="label">Output format</label>
              <input value={input.format} onChange={(e) => set("format", e.target.value)} placeholder="e.g. 150-word email" className="input" />
            </div>
            <div>
              <label className="label">Language</label>
              <input value={input.language} onChange={(e) => set("language", e.target.value)} placeholder="English" className="input" />
            </div>
          </div>

          <div>
            <label className="label">Creativity</label>
            <Pills options={CREATIVITY} value={input.creativity} onChange={(v) => set("creativity", v)} />
          </div>
          <div>
            <label className="label">Level of detail</label>
            <Pills options={DETAIL} value={input.detail} onChange={(v) => set("detail", v)} />
          </div>

          <div className="grid gap-4">
            <div>
              <label className="label">Context</label>
              <textarea value={input.context} onChange={(e) => set("context", e.target.value)} rows={2} placeholder="Background the model should know…" className="input resize-none" />
            </div>
            <div>
              <label className="label">Constraints</label>
              <textarea value={input.constraints} onChange={(e) => set("constraints", e.target.value)} rows={2} placeholder="One per line — e.g. avoid jargon; under 200 words" className="input resize-none" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Examples</label>
                <textarea value={input.examples} onChange={(e) => set("examples", e.target.value)} rows={2} placeholder="A sample of the ideal output…" className="input resize-none" />
              </div>
              <div>
                <label className="label">Workflow step</label>
                <input value={input.workflow} onChange={(e) => set("workflow", e.target.value)} placeholder="e.g. feeds a summarizer next" className="input" />
              </div>
            </div>
          </div>
        </div>

        {/* Output */}
        <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-white/60">
              <Wand2 className="h-4 w-4 text-accent-soft" /> Generated prompt
            </div>
            {output && (
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-white/10 px-2.5 py-1 text-xs text-white/60">
                  Quality <span className="font-semibold text-white">{score}</span>
                </span>
                <button onClick={onSave} className="btn-ghost px-3 py-1.5 text-xs">
                  {saved ? <Check className="h-3.5 w-3.5 text-mint" /> : <Save className="h-3.5 w-3.5" />}
                  {saved ? "Saved" : "Save"}
                </button>
              </div>
            )}
          </div>

          <motion.div key={output.length} initial={{ opacity: 0.6 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
            <CodePanel
              text={output}
              title="prompt.md"
              empty="Enter a goal on the left and your structured prompt builds here automatically."
            />
          </motion.div>

          {!output && (
            <div className="panel flex items-center gap-3 p-4 text-xs text-white/50">
              <RefreshCw className="h-4 w-4 text-accent-soft" />
              The prompt regenerates live as you adjust any field.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
