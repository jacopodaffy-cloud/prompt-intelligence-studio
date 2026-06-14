"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, AlertCircle, Lightbulb, Gauge, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { PageHeader, ScoreRing, ScoreBar } from "@/components/ui";
import { analyzePrompt, SCORE_LABELS } from "@/lib/engine";

const SAMPLE = `Write a blog post about productivity. Make it good and engaging for everyone.`;

const sevIcon = {
  critical: AlertCircle,
  warning: AlertTriangle,
  tip: Lightbulb,
};
const sevColor = {
  critical: "text-red-400 bg-red-400/10 border-red-400/20",
  warning: "text-amber-300 bg-amber-300/10 border-amber-300/20",
  tip: "text-cyanic bg-cyanic/10 border-cyanic/20",
};

export default function AnalyzerPage() {
  const [text, setText] = useState("");
  const analysis = useMemo(() => analyzePrompt(text), [text]);
  const hasInput = text.trim().length > 0;

  const barKeys = Object.keys(SCORE_LABELS) as (keyof typeof SCORE_LABELS)[];

  return (
    <div>
      <PageHeader
        eyebrow="Prompt Analyzer"
        title="Score any prompt across six dimensions"
        subtitle="Paste a prompt to see what's missing, where it's vague, and exactly how to make it perform."
        actions={
          <button onClick={() => setText(SAMPLE)} className="btn-ghost text-xs">
            Try a weak sample
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        {/* Input */}
        <div className="space-y-4">
          <div className="panel p-2">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={16}
              placeholder="Paste your prompt here…"
              className="input resize-none border-0 bg-transparent text-[13px] leading-relaxed focus:shadow-none"
            />
          </div>
          <div className="flex items-center justify-between px-1 text-xs text-white/40">
            <span>{analysis.wordCount} words</span>
            {hasInput && (
              <Link href="/optimizer" className="inline-flex items-center gap-1 text-accent-soft hover:underline">
                Optimize this prompt <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="space-y-5">
          {!hasInput ? (
            <div className="panel flex flex-col items-center justify-center gap-3 py-20 text-center">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/[0.04]">
                <Gauge className="h-7 w-7 text-white/30" />
              </div>
              <p className="text-sm font-medium text-white/70">Awaiting a prompt</p>
              <p className="max-w-xs text-xs text-white/40">Your six-dimension quality report and prioritized fixes will appear here instantly.</p>
            </div>
          ) : (
            <>
              <div className="panel flex items-center gap-6 p-6">
                <ScoreRing value={analysis.scores.overall} />
                <div className="flex-1">
                  <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-accent-soft">{analysis.readingGrade}</div>
                  <p className="text-sm leading-relaxed text-white/70">{analysis.summary}</p>
                </div>
              </div>

              <motion.div layout className="panel space-y-3.5 p-6">
                {barKeys.map((k) => (
                  <ScoreBar key={k} label={SCORE_LABELS[k]} value={analysis.scores[k]} />
                ))}
              </motion.div>

              <div className="space-y-2.5">
                {analysis.findings.length === 0 ? (
                  <div className="panel p-5 text-sm text-mint">No major issues found — this prompt is well constructed.</div>
                ) : (
                  analysis.findings.map((f, i) => {
                    const Icon = sevIcon[f.severity];
                    return (
                      <motion.div
                        key={f.id}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className="panel flex gap-3 p-4"
                      >
                        <div className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border ${sevColor[f.severity]}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-white">{f.label}</div>
                          <div className="text-xs leading-relaxed text-white/50">{f.detail}</div>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
