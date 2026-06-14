"use client";

import { Menu, Search, Command } from "lucide-react";

export function Topbar({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-white/[0.06] bg-ink-950/60 px-4 backdrop-blur-xl sm:px-6 lg:px-10">
      <button onClick={onMenu} className="rounded-lg p-2 text-white/60 hover:bg-white/5 lg:hidden">
        <Menu className="h-5 w-5" />
      </button>

      <div className="relative hidden max-w-md flex-1 items-center sm:flex">
        <Search className="pointer-events-none absolute left-3 h-4 w-4 text-white/30" />
        <input
          placeholder="Search prompts, templates, workflows…"
          className="input pl-9 pr-16"
        />
        <span className="pointer-events-none absolute right-3 hidden items-center gap-1 rounded-md border border-white/10 px-1.5 py-0.5 text-[10px] text-white/40 md:flex">
          <Command className="h-3 w-3" /> K
        </span>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <span className="hidden rounded-full border border-mint/25 bg-mint/10 px-3 py-1 text-[11px] font-medium text-mint sm:inline">
          Pro plan
        </span>
        <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-accent to-cyanic text-sm font-semibold text-white">
          J
        </div>
      </div>
    </header>
  );
}
