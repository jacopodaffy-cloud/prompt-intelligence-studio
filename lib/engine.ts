import { MODELS } from "./models";
import {
  Analysis,
  BuilderInput,
  Finding,
  PromptScores,
  Variant,
  VariantKey,
} from "./types";

/* -------------------------------------------------------------------------- */
/*  Prompt Intelligence Engine                                                */
/*  Deterministic, dependency-free prompt engineering. Works with no API key. */
/*  Swap in an LLM via /api/generate without touching the UI contract.        */
/* -------------------------------------------------------------------------- */

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

function titleCase(s: string) {
  return s.replace(/\b\w/g, (c) => c.toUpperCase());
}

const DETAIL_DEPTH: Record<BuilderInput["detail"], number> = {
  concise: 0,
  standard: 1,
  detailed: 2,
  exhaustive: 3,
};

const CREATIVITY_LABEL: Record<BuilderInput["creativity"], string> = {
  precise: "Stay literal and deterministic. Avoid embellishment.",
  balanced: "Balance accuracy with engaging, natural phrasing.",
  creative: "Lean into vivid, original ideas while staying on-task.",
  experimental: "Push for bold, unexpected angles and novel framing.",
};

/**
 * Build a complete, structured, model-aware prompt from builder inputs.
 */
export function generatePrompt(input: BuilderInput): string {
  const model = MODELS[input.model];
  const depth = DETAIL_DEPTH[input.detail];
  const goal = input.goal.trim() || "the user's objective";
  const audience = input.audience?.trim();
  const tone = input.tone?.trim();
  const format = input.format?.trim();
  const lang = input.language?.trim();
  const constraints = input.constraints?.trim();
  const examples = input.examples?.trim();
  const context = input.context?.trim();

  // Visual models (image / video / midjourney) get a different shape entirely.
  if (model.isVisual) {
    return buildVisualPrompt(input);
  }

  const role = inferRole(goal, input.model);
  const useTags = input.model === "claude";
  const open = (tag: string) => (useTags ? `<${tag}>` : `### ${titleCase(tag)}`);
  const close = (tag: string) => (useTags ? `</${tag}>` : "");

  const lines: string[] = [];

  // Role definition
  lines.push(`${open("role")}`);
  lines.push(
    `You are ${role}. ${model.guidance}`
  );
  if (close("role")) lines.push(close("role"));
  lines.push("");

  // Task objective
  lines.push(open("task"));
  lines.push(`Your objective: ${ensurePeriod(goal)}`);
  lines.push(CREATIVITY_LABEL[input.creativity]);
  if (close("task")) lines.push(close("task"));
  lines.push("");

  // Context (only when supplied or detail warrants scaffolding)
  if (context || depth >= 1) {
    lines.push(open("context"));
    if (context) lines.push(context);
    if (audience) lines.push(`Primary audience: ${audience}. Calibrate vocabulary, depth, and assumptions to them.`);
    if (!context && !audience) lines.push("Assume a professional context. If a critical detail is missing, ask one clarifying question before proceeding.");
    if (close("context")) lines.push(close("context"));
    lines.push("");
  }

  // Constraints
  const constraintList = buildConstraints(input);
  if (constraintList.length) {
    lines.push(open("constraints"));
    constraintList.forEach((c) => lines.push(`- ${c}`));
    if (close("constraints")) lines.push(close("constraints"));
    lines.push("");
  }

  // Output format
  lines.push(open("output_format"));
  lines.push(buildFormatBlock(format, tone, lang, depth));
  if (close("output_format")) lines.push(close("output_format"));
  lines.push("");

  // Success criteria (added from standard detail up)
  if (depth >= 1) {
    lines.push(open("success_criteria"));
    buildSuccessCriteria(goal, input).forEach((s) => lines.push(`- ${s}`));
    if (close("success_criteria")) lines.push(close("success_criteria"));
    lines.push("");
  }

  // Examples
  if (examples) {
    lines.push(open("examples"));
    lines.push(examples);
    if (close("examples")) lines.push(close("examples"));
    lines.push("");
  }

  // Edge cases + quality checks for richer detail levels
  if (depth >= 2) {
    lines.push(open("edge_cases"));
    lines.push("- If information is missing or ambiguous, state your assumption explicitly rather than inventing facts.");
    lines.push("- If the request is out of scope or unsafe, say so and propose the closest safe alternative.");
    if (close("edge_cases")) lines.push(close("edge_cases"));
    lines.push("");

    lines.push(open("quality_check"));
    lines.push("Before finalizing, silently verify the response meets every success criterion and the requested format. Revise if any are unmet.");
    if (close("quality_check")) lines.push(close("quality_check"));
    lines.push("");
  }

  if (input.workflow?.trim()) {
    lines.push(open("workflow"));
    lines.push(`This prompt is step in a larger workflow: ${input.workflow.trim()}. Produce output that feeds cleanly into the next step.`);
    if (close("workflow")) lines.push(close("workflow"));
    lines.push("");
  }

  return lines.join("\n").trim();
}

function buildVisualPrompt(input: BuilderInput): string {
  const model = MODELS[input.model];
  const subject = input.goal.trim() || "a striking subject";
  const tone = input.tone?.trim();
  const ctx = input.context?.trim();
  const constraints = input.constraints?.trim();

  if (input.model === "midjourney") {
    const parts = [
      subject,
      ctx,
      tone ? `${tone} mood` : "cinematic mood",
      "volumetric lighting",
      "ultra-detailed",
      input.creativity === "experimental" ? "surreal, unexpected composition" : "balanced composition",
    ].filter(Boolean);
    const params =
      input.model === "midjourney"
        ? `--ar ${input.format?.includes("9:16") ? "9:16" : "16:9"} --style raw --v 6`
        : "";
    return `${parts.join(", ")} ${params}`.trim();
  }

  const lines = [
    `Subject: ${subject}`,
    ctx ? `Scene / setting: ${ctx}` : "Scene / setting: describe a fitting, evocative environment",
    `Lighting: ${tone ? `${tone}, ` : ""}directional with depth and atmosphere`,
    "Composition: rule-of-thirds, clear focal point, intentional negative space",
    input.model === "video"
      ? "Camera: slow dolly-in, shallow depth of field, 24fps cinematic motion"
      : "Camera / lens: 35mm, f/1.8, shallow depth of field",
    "Style: high-fidelity, coherent, professional finish",
    constraints ? `Avoid: ${constraints}` : "Avoid: text artifacts, distortion, watermarks",
  ];
  return `${model.name} prompt\n\n${lines.join("\n")}`;
}

function inferRole(goal: string, model: BuilderInput["model"]): string {
  const g = goal.toLowerCase();
  if (model === "coding") return "a senior software engineer and meticulous code reviewer";
  if (model === "research") return "a rigorous research analyst who cites sources";
  if (/market|ad|campaign|brand|growth/.test(g)) return "a world-class marketing strategist and copywriter";
  if (/sell|sales|pitch|outreach|cold email/.test(g)) return "an elite B2B sales copywriter";
  if (/blog|article|content|write|essay|story/.test(g)) return "an award-winning long-form writer and editor";
  if (/seo|keyword|rank|search/.test(g)) return "a senior SEO content strategist";
  if (/plan|strategy|roadmap|business/.test(g)) return "a sharp strategy consultant";
  if (/teach|explain|learn|tutor|course/.test(g)) return "a patient expert educator";
  return "a precise, senior domain expert";
}

function buildConstraints(input: BuilderInput): string[] {
  const out: string[] = [];
  if (input.constraints?.trim()) {
    input.constraints
      .split(/[\n;]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((c) => out.push(c));
  }
  if (input.tone?.trim()) out.push(`Maintain a ${input.tone.trim()} tone throughout.`);
  if (input.language?.trim()) out.push(`Write the response in ${input.language.trim()}.`);
  if (input.detail === "concise") out.push("Be concise — no filler, preamble, or restating the question.");
  if (input.detail === "exhaustive") out.push("Be thorough and leave no relevant angle unaddressed.");
  return out;
}

function buildFormatBlock(
  format: string | undefined,
  tone: string | undefined,
  lang: string | undefined,
  depth: number
): string {
  if (format) {
    return `Deliver the output as: ${ensurePeriod(format)}${
      depth >= 2 ? " Use clear headings and scannable structure." : ""
    }`;
  }
  return depth >= 2
    ? "Use clear markdown: a one-line summary, then logically grouped sections with headings and bullet points where helpful."
    : "Respond in clean, well-structured markdown.";
}

function buildSuccessCriteria(goal: string, input: BuilderInput): string[] {
  const out = [
    "Directly accomplishes the stated objective without drifting off-topic.",
    "Is specific and actionable — no vague generalities.",
  ];
  if (input.audience?.trim()) out.push(`Reads naturally for the target audience (${input.audience.trim()}).`);
  if (input.format?.trim()) out.push("Matches the requested output format exactly.");
  out.push("Could be used as-is, with no further editing required.");
  return out;
}

function ensurePeriod(s: string) {
  const t = s.trim();
  return /[.!?]$/.test(t) ? t : `${t}.`;
}

/* -------------------------------------------------------------------------- */
/*  Analyzer                                                                   */
/* -------------------------------------------------------------------------- */

export function analyzePrompt(text: string, modelHint?: BuilderInput["model"]): Analysis {
  const raw = text.trim();
  const lower = raw.toLowerCase();
  const words = raw ? raw.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const sentences = raw.split(/[.!?]+/).filter((s) => s.trim().length > 0);

  const findings: Finding[] = [];
  const add = (f: Finding) => findings.push(f);

  const has = (re: RegExp) => re.test(lower);
  const hasRole = has(/you are|act as|as an? (expert|senior|professional)|your role/);
  const hasFormat = has(/format|markdown|json|bullet|table|list|headings?|output (as|in)|step-by-step/);
  const hasContext = has(/context|background|audience|for (a|an|my)|given|assume/);
  const hasConstraints = has(/must|should|do not|don't|avoid|limit|no more than|within|constraint|only/);
  const hasExamples = has(/example|e\.g\.|for instance|such as|sample/);
  const hasGoal = wordCount > 0;
  const hasStructure = /\n\s*[-*\d]/.test(raw) || /#{1,6}\s/.test(raw) || /<\w+>/.test(raw);
  const hasSuccess = has(/success|criteria|goal is|should achieve|ensure|make sure/);

  const vagueHits = (lower.match(/\b(good|nice|better|some|stuff|things?|etc\.?|appropriate|relevant|high[- ]quality)\b/g) || []).length;
  const longRun = sentences.some((s) => s.split(/\s+/).length > 45);

  // Findings
  if (!hasRole) add({ id: "role", label: "No role defined", severity: "warning", detail: "Assign the model a clear role (e.g. 'You are a senior copywriter…'). Roles measurably sharpen tone and expertise." });
  if (!hasContext) add({ id: "context", label: "Missing context", severity: "critical", detail: "Add who it's for and any background. Without context the model guesses — and guesses generically." });
  if (!hasFormat) add({ id: "format", label: "Output format unspecified", severity: "critical", detail: "State the exact deliverable shape (markdown, JSON, table, word count). Ambiguous output is the #1 cause of rework." });
  if (!hasConstraints) add({ id: "constraints", label: "No constraints", severity: "warning", detail: "Add boundaries — length, what to avoid, must-haves. Constraints raise reliability." });
  if (!hasStructure && wordCount > 40) add({ id: "structure", label: "Flat structure", severity: "warning", detail: "Break the instruction into sections or numbered steps. Structured prompts are followed more faithfully." });
  if (vagueHits >= 2) add({ id: "vague", label: `Vague wording (${vagueHits})`, severity: "warning", detail: "Words like 'good', 'relevant', 'high-quality' aren't measurable. Replace with concrete, checkable specifics." });
  if (longRun) add({ id: "runon", label: "Run-on instruction", severity: "tip", detail: "A sentence runs very long. Split it so each instruction is isolated and unambiguous." });
  if (!hasExamples && wordCount > 25) add({ id: "examples", label: "No examples", severity: "tip", detail: "One worked example anchors quality far more than adjectives. Add a short sample of the ideal output." });
  if (!hasSuccess && wordCount > 30) add({ id: "success", label: "No success criteria", severity: "tip", detail: "Tell the model how 'done' is judged so it can self-check before answering." });
  if (wordCount < 8) add({ id: "thin", label: "Very thin prompt", severity: "critical", detail: "This is too short to steer the model. Add objective, context, and the desired output." });

  // Scores
  const scores = computeScores({
    hasRole, hasFormat, hasContext, hasConstraints, hasExamples, hasStructure, hasSuccess,
    vagueHits, wordCount, sentences: sentences.length, longRun, modelHint,
  });

  const suggestions: string[] = findings
    .slice()
    .sort((a, b) => sev(b.severity) - sev(a.severity))
    .slice(0, 5)
    .map((f) => f.detail);

  if (!findings.length) suggestions.push("Strong prompt. Consider an edge-case clause and a one-line self-check to push reliability higher.");

  const grade =
    scores.overall >= 85 ? "Excellent" :
    scores.overall >= 70 ? "Strong" :
    scores.overall >= 55 ? "Decent" :
    scores.overall >= 40 ? "Weak" : "Poor";

  return {
    scores,
    findings,
    suggestions,
    wordCount,
    readingGrade: grade,
    summary: buildSummary(scores, findings, grade),
  };
}

function sev(s: Finding["severity"]) {
  return s === "critical" ? 3 : s === "warning" ? 2 : 1;
}

function computeScores(x: {
  hasRole: boolean; hasFormat: boolean; hasContext: boolean; hasConstraints: boolean;
  hasExamples: boolean; hasStructure: boolean; hasSuccess: boolean;
  vagueHits: number; wordCount: number; sentences: number; longRun: boolean;
  modelHint?: BuilderInput["model"];
}): PromptScores {
  const lengthFit = x.wordCount === 0 ? 0 : x.wordCount < 10 ? 35 : x.wordCount < 25 ? 65 : x.wordCount < 220 ? 92 : 78;

  let clarity = 50 + (x.hasRole ? 14 : 0) + (x.hasFormat ? 14 : 0) - x.vagueHits * 6 - (x.longRun ? 8 : 0);
  clarity = clamp((clarity + lengthFit) / 1.5);

  let specificity = 40 + (x.hasContext ? 16 : 0) + (x.hasConstraints ? 16 : 0) + (x.hasExamples ? 12 : 0) - x.vagueHits * 5;
  specificity = clamp(specificity);

  let structure = 45 + (x.hasStructure ? 26 : 0) + (x.hasFormat ? 12 : 0) + (x.hasSuccess ? 8 : 0) - (x.longRun ? 8 : 0);
  structure = clamp(structure);

  let creativity = 55 + (x.hasExamples ? 8 : 0) + (x.wordCount > 60 ? 10 : 0);
  creativity = clamp(creativity);

  let reliability = 42 + (x.hasConstraints ? 18 : 0) + (x.hasSuccess ? 16 : 0) + (x.hasFormat ? 12 : 0) - x.vagueHits * 4;
  reliability = clamp(reliability);

  let modelFit = 60 + (x.hasFormat ? 12 : 0) + (x.hasRole ? 10 : 0) + (x.hasStructure ? 8 : 0);
  modelFit = clamp(modelFit);

  const overall = clamp(
    Math.round(
      clarity * 0.22 + specificity * 0.2 + structure * 0.18 +
      reliability * 0.2 + modelFit * 0.12 + creativity * 0.08
    )
  );

  return {
    clarity: Math.round(clarity),
    specificity: Math.round(specificity),
    structure: Math.round(structure),
    creativity: Math.round(creativity),
    reliability: Math.round(reliability),
    modelFit: Math.round(modelFit),
    overall,
  };
}

function buildSummary(scores: PromptScores, findings: Finding[], grade: string): string {
  const crit = findings.filter((f) => f.severity === "critical").length;
  if (scores.overall === 0) return "Paste a prompt to analyze its quality across six dimensions.";
  if (crit > 0) return `${grade} prompt (${scores.overall}/100) with ${crit} critical gap${crit > 1 ? "s" : ""}. Fixing the items below will move it into high-performing territory.`;
  if (scores.overall >= 85) return `${grade} prompt (${scores.overall}/100). It's structured, specific, and production-ready.`;
  return `${grade} prompt (${scores.overall}/100). A few targeted upgrades will sharpen reliability and precision.`;
}

/* -------------------------------------------------------------------------- */
/*  Optimizer + Variants                                                       */
/* -------------------------------------------------------------------------- */

export type OptimizeMode = "better" | "powerful";

export function optimizePrompt(text: string, mode: OptimizeMode, model: BuilderInput["model"] = "chatgpt"): string {
  const base = text.trim();
  if (!base) return "";
  const a = analyzePrompt(base, model);
  const m = MODELS[model];
  const useTags = model === "claude";
  const tag = (name: string, content: string) =>
    useTags ? `<${name}>\n${content}\n</${name}>` : `### ${titleCase(name.replace(/_/g, " "))}\n${content}`;

  const role = inferRole(base, model);
  const missing = new Set(a.findings.map((f) => f.id));

  const blocks: string[] = [];
  blocks.push(tag("role", `You are ${role}. ${m.guidance}`));
  blocks.push(tag("task", base));

  if (missing.has("context")) blocks.push(tag("context", "Audience and background: <fill in who this is for and any constraints>. If a critical detail is missing, ask one clarifying question first."));
  blocks.push(tag("constraints", [
    "- Be specific and concrete — replace any vague wording with measurable detail.",
    mode === "powerful" ? "- Think step-by-step internally before producing the final answer." : "- Stay focused; no filler or preamble.",
    "- Do not invent facts; flag assumptions explicitly.",
  ].join("\n")));

  blocks.push(tag("output_format", mode === "powerful"
    ? "Begin with a one-line summary. Then provide the full deliverable in clean markdown with clear headings. End with a short self-check."
    : "Respond in clean, well-structured markdown with headings or bullets where helpful."));

  if (mode === "powerful") {
    blocks.push(tag("success_criteria", [
      "- Directly accomplishes the objective and is usable as-is.",
      "- Specific, structured, and free of generic filler.",
      "- Every constraint above is satisfied.",
    ].join("\n")));
    blocks.push(tag("quality_check", "Before answering, silently verify the response meets every success criterion and the requested format. Revise if any are unmet."));
  }

  return blocks.join("\n\n");
}

const VARIANT_META: { key: VariantKey; label: string; description: string }[] = [
  { key: "concise", label: "Concise", description: "Minimal, efficient, zero filler." },
  { key: "advanced", label: "Advanced", description: "Full structure with success criteria." },
  { key: "creative", label: "Creative", description: "Encourages bold, original output." },
  { key: "professional", label: "Professional", description: "Polished, business-ready tone." },
  { key: "modelOptimized", label: "Model-Optimized", description: "Tuned to the selected model." },
  { key: "beginner", label: "Beginner-Friendly", description: "Approachable and well explained." },
  { key: "expert", label: "Expert-Level", description: "Dense, high-context, no hand-holding." },
  { key: "highPrecision", label: "High-Precision", description: "Maximum specificity & guardrails." },
];

export function generateVariants(goal: string, model: BuilderInput["model"] = "chatgpt"): Variant[] {
  const g = goal.trim();
  if (!g) return [];
  const m = MODELS[model];
  const role = inferRole(g, model);

  const make = (key: VariantKey): string => {
    switch (key) {
      case "concise":
        return `${role.replace(/^a /, "Act as a ")}. ${ensurePeriod(g)} Be concise and direct — deliver only the result in clean markdown, no preamble.`;
      case "advanced":
        return optimizePrompt(g, "powerful", model);
      case "creative":
        return `You are ${role} with an inventive streak. Objective: ${ensurePeriod(g)} Explore at least three distinct creative angles, then develop the strongest one. Favor vivid, original phrasing over the obvious choice.`;
      case "professional":
        return `You are ${role}. Objective: ${ensurePeriod(g)} Maintain a confident, professional tone suitable for executives. Deliver in clean markdown with a summary line, structured body, and clear next steps.`;
      case "modelOptimized":
        return `You are ${role}. ${m.guidance}\n\nObjective: ${ensurePeriod(g)}\nOptimize specifically for ${m.name} (${m.vendor}).`;
      case "beginner":
        return `You are ${role} and a patient teacher. Objective: ${ensurePeriod(g)} Explain your output in plain language, define any jargon, and walk through it step by step so a beginner can follow.`;
      case "expert":
        return `You are ${role} writing for fellow experts. Objective: ${ensurePeriod(g)} Skip basics, use precise domain terminology, and prioritize depth, nuance, and non-obvious insight.`;
      case "highPrecision":
        return optimizePrompt(g, "powerful", model) + "\n\n### Precision Rules\n- Quantify everything possible.\n- State assumptions explicitly.\n- If confidence is low on any claim, label it.";
    }
  };

  return VARIANT_META.map((v) => ({ ...v, prompt: make(v.key) }));
}

export const SCORE_LABELS: Record<keyof Omit<PromptScores, "overall">, string> = {
  clarity: "Clarity",
  specificity: "Specificity",
  structure: "Structure",
  creativity: "Creativity",
  reliability: "Reliability",
  modelFit: "Model Fit",
};
