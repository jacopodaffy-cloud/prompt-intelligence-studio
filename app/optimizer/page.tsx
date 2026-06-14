"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Zap, Layers, Save, Check } from "lucide-react";
import { PageHeader, CodePanel } from "@/components/ui";
import { ModelPicker } from "@/components/ModelPicker";
import { optimizePrompt, generateVariants, analyzePrompt } from "@/lib/engine";
import { ModelId, Variant } from "@/lib/types";
import { useSavedPrompts } from "@/lib/store";

type Mode = "optimize" | "variants";

export default function OptimizerPage() {
  const { save } = useSavedPrompts();
  const [text, setText] = useState("");
  const [model, setModel] = useState<ModelId>("chatgpt");
  const [mode, setMode] = useState<Mode>("optimize");
  const [output, setOutput] = useState("");
  const [variants, setVariants] = useState<Variant[]>([]);
  const [savedKey, setSavedKey] = useState<string | null>(null);

  const run = (kind: "better" | "powerful") => {
    if (!text.trim()) return;
    setOutput(optimizePrompt(text, kind, model));
    setMode("optimize");
  };

  const runVariants = () => {
    if (!text.trim()) return;
    setVariants(generateVariants(text, model));
    setMode("variants");
  };

  const saveOne = (title: string, body: string, key: string) => {
    save({ title: title.slice(0, 60), body, model, tags: ["optimizer"], collection: "Optimizer", scoreOverall: analyzePrompt(body, model).scores.overall });
    setSavedKey(key);
    setTimeout(() => setSavedKey(null), 1600);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Prompt Optimizer"
        title="Rewrite weak prompts into powerful ones"
        subtitle="One click to make any prompt better or more powerful — or fan it out into eight tuned variants."
      />

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        {/* Input */}
        <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="panel p-2">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={9}
              placeholder="Paste a rough or weak prompt…"
              className="input resize-none border-0 bg-transparent text-[13px] leading-relaxed focus:shadow-none"
            />
          </div>

          <div>
            <span className="label">Optimize for model</span>
            <ModelPicker value={model} onChange={setModel} />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button onClick={() => run("better")} className="btn-ghost justify-center">
              <Sparkles className="h-4 w-4 text-cyanic" /> Make Better
            </button>
            <button onClick={() => run("powerful")} className="btn-primary justify-center">
              <Zap className="h-4 w-4" /> Make Powerful
            </button>
            <button onClick={runVariants} className="btn-ghost justify-center">
              <Layers className="h-4 w-4 text-mint" /> 8 Variants
            </button>
          </div>
        </div>

        {/* Output */}
        <div className="space-y-4">
          {mode === "optimize" && (
            <>
              {output ? (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <CodePanel
                    text={output}
                    title="optimized.md"
                    actions={
                      <button onClick={() => saveOne(text || "Optimized prompt", output, "opt")} className="btn-ghost px-2.5 py-1.5 text-xs">
                        {savedKey === "opt" ? <Check className="h-3.5 w-3.5 text-mint" /> : <Save className="h-3.5 w-3.5" />}
                        {savedKey === "opt" ? "Saved" : "Save"}
                      </button>
                    }
                  />
                </motion.div>
              ) : (
                <EmptyState />
              )}
            </>
          )}

          {mode === "variants" && (
            <div className="grid gap-4 sm:grid-cols-2">
              {variants.map((v, i) => (
                <motion.div
                  key={v.key}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="panel flex flex-col overflow-hidden"
                >
                  <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2.5">
                    <div>
                      <div className="text-sm font-medium text-white">{v.label}</div>
                      <div className="text-[11px] text-white/40">{v.description}</div>
                    </div>
                    <button onClick={() => saveOne(`${v.label}: ${text}`, v.prompt, v.key)} className="rounded-lg p-1.5 text-white/40 hover:bg-white/5 hover:text-white">
                      {savedKey === v.key ? <Check className="h-4 w-4 text-mint" /> : <Save className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="max-h-52 overflow-auto p-3.5">
                    <pre className="codeblock text-white/80">{v.prompt}</pre>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="panel flex flex-col items-center justify-center gap-3 py-20 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/[0.04]">
        <Sparkles className="h-7 w-7 text-white/30" />
      </div>
      <p className="text-sm font-medium text-white/70">Ready to optimize</p>
      <p className="max-w-xs text-xs text-white/40">Paste a prompt and choose Make Better, Make Powerful, or generate 8 variants.</p>
    </div>
  );
}
