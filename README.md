# Prompt Intelligence Studio

A premium workspace that turns vague ideas into high-performance AI prompts — build, analyze, optimize, and ship prompts for any model. Ships as a **web app** and an **installable Android APK**.

> **Runs with zero configuration and fully offline.** A built-in deterministic prompt-engineering engine powers every feature — **no API key, no server, no internet required.**

## Stack

- **Next.js 14** (App Router, static export) + **TypeScript**
- **TailwindCSS** (custom dark design system)
- **Framer Motion** (page transitions, micro-interactions)
- **lucide-react** icons
- Local persistence via `localStorage`
- **Capacitor 6** + **GitHub Actions** → installable Android APK (offline-capable)

## Run the web app

```bash
npm install
npm run dev      # http://localhost:3000
```

## Build the Android APK

No Android tooling needed locally — it builds in the cloud. See **[BUILD_ANDROID.md](BUILD_ANDROID.md)**:

1. Push this repo to GitHub.
2. The **Build Android APK** workflow runs automatically.
3. Download the `app-debug.apk` artifact and install it on your phone.

## Features

| Page | What it does |
| --- | --- |
| **Dashboard** | Overview, stats, quick actions, recent saved prompts |
| **Builder** | 12-field form → structured, model-aware prompt generated live |
| **Analyzer** | Scores a prompt across 6 dimensions + prioritized fixes |
| **Optimizer** | One-click *Make Better* / *Make Powerful* + 8 tuned variants |
| **Templates** | 16 searchable, categorized templates with `{{variables}}` |
| **Library** | Saved prompts: search, tag, duplicate, delete, export JSON |
| **Playground** | Side-by-side A/B comparison with live variable substitution |
| **Workflows** | Chain prompts into multi-step pipelines |

## The engine (`lib/engine.ts`)

Pure, dependency-free, runs client-side (so it works offline and in the APK):

- `generatePrompt(input)` — assembles role, context, constraints, format, success criteria, edge cases, and quality checks; model-aware (XML tags for Claude, params for Midjourney, etc.).
- `analyzePrompt(text)` — heuristic scoring for clarity, specificity, structure, creativity, reliability, and model-fit + findings/suggestions.
- `optimizePrompt(text, mode, model)` — rewrites weak prompts.
- `generateVariants(goal, model)` — 8 stylistic variants.

Model profiles live in `lib/models.ts`. Templates in `lib/templates.ts`. Persistence is isolated in `lib/store.ts` — swap it for Supabase/Postgres in one file.

## Roadmap stubs

Auth, subscriptions/credits, team workspaces, role-based permissions, analytics, signed Play-Store release builds, and DOCX/PDF export are designed-for but not wired in this MVP — the engine and component contracts are built to absorb them without UI rewrites.
