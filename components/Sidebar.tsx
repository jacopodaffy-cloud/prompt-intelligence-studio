"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Wand2,
  Gauge,
  Sparkles,
  LibraryBig,
  FlaskConical,
  LayoutTemplate,
  GitBranch,
  X,
  Zap,
} from "lucide-react";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/builder", label: "Prompt Builder", icon: Wand2 },
  { href: "/analyzer", label: "Analyzer", icon: Gauge },
  { href: "/optimizer", label: "Optimizer", icon: Sparkles },
  { href: "/templates", label: "Templates", icon: LayoutTemplate },
  { href: "/library", label: "Library", icon: LibraryBig },
  { href: "/playground", label: "Playground", icon: FlaskConical },
  { href: "/workflow", label: "Workflows", icon: GitBranch },
];

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1 px-3">
      {NAV.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
              active ? "text-white" : "text-white/55 hover:text-white/90"
            }`}
          >
            {active && (
              <motion.span
                layoutId="nav-active"
                className="absolute inset-0 rounded-xl border border-accent/30 bg-accent/10"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <Icon className={`relative z-10 h-[18px] w-[18px] ${active ? "text-accent-soft" : ""}`} />
            <span className="relative z-10 font-medium">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5 px-5 pb-5 pt-6">
      <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent to-accent-deep shadow-glow">
        <Zap className="h-5 w-5 text-white" />
      </div>
      <div className="leading-tight">
        <div className="text-sm font-semibold tracking-tight">Prompt Intelligence</div>
        <div className="text-[11px] text-white/40">Studio</div>
      </div>
    </div>
  );
}

function CreditCard() {
  return (
    <div className="mx-3 mt-auto mb-4 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent p-4">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="text-white/60">Credits</span>
        <span className="font-semibold text-white">840 / 1000</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-[84%] rounded-full bg-gradient-to-r from-accent to-cyanic" />
      </div>
      <button className="btn-primary mt-3 w-full text-xs">Upgrade plan</button>
    </div>
  );
}

export function Sidebar({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  return (
    <>
      {/* Desktop */}
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-[260px] flex-col border-r border-white/[0.06] bg-ink-900/60 backdrop-blur-xl lg:flex">
        <Brand />
        <NavList />
        <CreditCard />
      </aside>

      {/* Mobile */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
              className="fixed left-0 top-0 z-50 flex h-screen w-[270px] flex-col border-r border-white/10 bg-ink-900 lg:hidden"
            >
              <div className="flex items-center justify-between">
                <Brand />
                <button onClick={onClose} className="mr-4 rounded-lg p-2 text-white/50 hover:bg-white/5">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <NavList onNavigate={onClose} />
              <CreditCard />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
