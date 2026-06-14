"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Wand2,
  Gauge,
  Sparkles,
  FlaskConical,
  ArrowRight,
  TrendingUp,
  Zap,
  Library,
} from "lucide-react";
import { useSavedPrompts } from "@/lib/store";
import { MODELS } from "@/lib/models";

const QUICK = [
  { href: "/builder", title: "Build a prompt", desc: "Turn an idea into a structured prompt", icon: Wand2, accent: "from-accent to-accent-deep" },
  { href: "/analyzer", title: "Analyze quality", desc: "Score any prompt across 6 dimensions", icon: Gauge, accent: "from-cyanic to-accent" },
  { href: "/optimizer", title: "Optimize & vary", desc: "Make Better, Make Powerful, 8 variants", icon: Sparkles, accent: "from-mint to-cyanic" },
  { href: "/playground", title: "Playground", desc: "Compare prompts side by side", icon: FlaskConical, accent: "from-accent-soft to-accent" },
];

const STATS = [
  { label: "Prompts created", value: "1,284", delta: "+12%", icon: Wand2 },
  { label: "Avg. quality score", value: "87", delta: "+6 pts", icon: TrendingUp },
  { label: "Credits used", value: "840", delta: "of 1,000", icon: Zap },
  { label: "Templates", value: "16", delta: "library", icon: Library },
];

const container = { show: { transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } };

export default function Dashboard() {
  const { items } = useSavedPrompts();

  return (
    <div>
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="panel relative overflow-hidden p-7 sm:p-9"
      >
        <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute -bottom-24 right-32 h-56 w-56 rounded-full bg-cyanic/10 blur-3xl" />
        <div className="relative">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-white/60">
            <span className="h-1.5 w-1.5 rounded-full bg-mint animate-pulse" /> Local engine active — no API key needed
          </div>
          <h1 className="max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
            Turn a vague idea into a <span className="gradient-text">high-performance prompt</span> in seconds.
          </h1>
          <p className="mt-3 max-w-xl text-sm text-white/55">
            Build, analyze, optimize, and ship prompts for ChatGPT, Claude, Gemini, image &amp; video models — all in one premium workspace.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/builder" className="btn-primary">
              <Wand2 className="h-4 w-4" /> Start building
            </Link>
            <Link href="/analyzer" className="btn-ghost">
              <Gauge className="h-4 w-4" /> Analyze a prompt
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        {STATS.map((s) => (
          <motion.div key={s.label} variants={item} className="panel p-5">
            <div className="mb-3 flex items-center justify-between">
              <s.icon className="h-5 w-5 text-accent-soft" />
              <span className="text-[11px] font-medium text-white/40">{s.delta}</span>
            </div>
            <div className="text-2xl font-semibold text-white">{s.value}</div>
            <div className="text-xs text-white/45">{s.label}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Quick actions */}
      <h2 className="mb-3 mt-9 text-sm font-semibold uppercase tracking-wider text-white/40">Quick actions</h2>
      <motion.div variants={container} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2">
        {QUICK.map((q) => (
          <motion.div variants={item} key={q.href}>
            <Link
              href={q.href}
              className="group panel flex items-center gap-4 p-5 transition-all hover:border-accent/30 hover:shadow-glow"
            >
              <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${q.accent}`}>
                <q.icon className="h-6 w-6 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-white">{q.title}</div>
                <div className="truncate text-sm text-white/45">{q.desc}</div>
              </div>
              <ArrowRight className="h-5 w-5 text-white/30 transition-all group-hover:translate-x-1 group-hover:text-accent-soft" />
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* Recent */}
      <div className="mb-3 mt-9 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-white/40">Recent prompts</h2>
        <Link href="/library" className="text-xs text-accent-soft hover:underline">View library →</Link>
      </div>
      <div className="panel divide-y divide-white/[0.06] overflow-hidden">
        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/[0.04]">
              <Library className="h-6 w-6 text-white/30" />
            </div>
            <div>
              <p className="text-sm font-medium text-white/80">No saved prompts yet</p>
              <p className="text-xs text-white/40">Build or optimize a prompt, then save it to see it here.</p>
            </div>
            <Link href="/builder" className="btn-ghost mt-1 text-xs">Create your first prompt</Link>
          </div>
        ) : (
          items.slice(0, 6).map((p) => (
            <div key={p.id} className="flex items-center gap-4 px-5 py-3.5">
              <span className="h-2 w-2 rounded-full" style={{ background: MODELS[p.model].accent }} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-white/90">{p.title}</div>
                <div className="truncate text-xs text-white/40">{p.collection} · {MODELS[p.model].name}</div>
              </div>
              {typeof p.scoreOverall === "number" && (
                <span className="rounded-full border border-white/10 px-2 py-0.5 text-xs text-white/60">{p.scoreOverall}</span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
