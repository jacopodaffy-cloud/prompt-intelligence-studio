"use client";

import { useMemo, useState } from "react";
import { FlaskConical, Variable } from "lucide-react";
import { PageHeader, CopyButton } from "@/components/ui";
import { analyzePrompt } from "@/lib/engine";

function extractVars(text: string): string[] {
  const set = new Set<string>();
  const re = /\{\{\s*([\w-]+)\s*\}\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) set.add(m[1]);
  return Array.from(set);
}

function fill(text: string, vars: Record<string, string>) {
  return text.replace(/\{\{\s*([\w-]+)\s*\}\}/g, (_, k) => vars[k]?.trim() || `{{${k}}}`);
}

function Side({
  label,
  value,
  onChange,
  vars,
  onVar,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  vars: Record<string, string>;
  onVar: (k: string, v: string) => void;
}) {
  const names = useMemo(() => extractVars(value), [value]);
  const filled = useMemo(() => fill(value, vars), [value, vars]);
  const score = useMemo(() => (filled.trim() ? analyzePrompt(filled).scores.overall : 0), [filled]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-white/40">{label}</span>
        {filled.trim() && (
          <span className="rounded-full border border-white/10 px-2.5 py-0.5 text-xs text-white/60">
            Score <span className="font-semibold text-white">{score}</span>
          </span>
        )}
      </div>

      <div className="panel p-2">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={8}
          placeholder="Write a prompt. Use {{variables}} for dynamic placeholders…"
          className="input resize-none border-0 bg-transparent text-[13px] leading-relaxed focus:shadow-none"
        />
      </div>

      {names.length > 0 && (
        <div className="panel space-y-2.5 p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/40">
            <Variable className="h-3.5 w-3.5" /> Variables
          </div>
          {names.map((n) => (
            <div key={n} className="flex items-center gap-2">
              <span className="w-28 shrink-0 truncate text-xs text-accent-soft">{`{{${n}}}`}</span>
              <input value={vars[n] || ""} onChange={(e) => onVar(n, e.target.value)} placeholder={`value for ${n}`} className="input py-1.5 text-xs" />
            </div>
          ))}
        </div>
      )}

      {filled.trim() && (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-ink-950/60">
          <div className="flex items-center justify-between border-b border-white/[0.06] bg-white/[0.02] px-4 py-2">
            <span className="text-[11px] font-medium text-white/40">Resolved preview</span>
            <CopyButton text={filled} />
          </div>
          <div className="max-h-56 overflow-auto p-4">
            <pre className="codeblock text-white/80">{filled}</pre>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PlaygroundPage() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [vars, setVars] = useState<Record<string, string>>({});
  const setVar = (k: string, v: string) => setVars((p) => ({ ...p, [k]: v }));

  return (
    <div>
      <PageHeader
        eyebrow="Playground"
        title="Compare prompts side by side"
        subtitle="Edit two prompts live, wire up {{variables}}, and watch each version's quality score update in real time."
      />

      {!a && !b && (
        <div className="panel mb-6 flex items-center gap-3 p-4 text-sm text-white/55">
          <FlaskConical className="h-5 w-5 text-accent-soft" />
          Tip: paste a base prompt on the left and a variation on the right to A/B them instantly.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Side label="Version A" value={a} onChange={setA} vars={vars} onVar={setVar} />
        <Side label="Version B" value={b} onChange={setB} vars={vars} onVar={setVar} />
      </div>
    </div>
  );
}
