"use client";

import { MODEL_LIST } from "@/lib/models";
import { ModelId } from "@/lib/types";

export function ModelPicker({ value, onChange }: { value: ModelId; onChange: (m: ModelId) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {MODEL_LIST.map((m) => {
        const active = m.id === value;
        return (
          <button
            key={m.id}
            onClick={() => onChange(m.id)}
            className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-all ${
              active
                ? "border-accent/60 bg-accent/10"
                : "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]"
            }`}
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ background: m.accent, boxShadow: active ? `0 0 10px ${m.accent}` : "none" }}
            />
            <span className="text-sm font-medium text-white">{m.name}</span>
            <span className="text-[11px] text-white/40">{m.vendor}</span>
          </button>
        );
      })}
    </div>
  );
}
