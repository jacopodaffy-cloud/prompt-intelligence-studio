export type ModelId =
  | "chatgpt"
  | "claude"
  | "gemini"
  | "midjourney"
  | "image"
  | "video"
  | "coding"
  | "research";

export type Creativity = "precise" | "balanced" | "creative" | "experimental";
export type Detail = "concise" | "standard" | "detailed" | "exhaustive";

export interface BuilderInput {
  goal: string;
  audience?: string;
  tone?: string;
  format?: string;
  model: ModelId;
  creativity: Creativity;
  detail: Detail;
  language?: string;
  constraints?: string;
  examples?: string;
  context?: string;
  workflow?: string;
}

export type ScoreKey =
  | "clarity"
  | "specificity"
  | "structure"
  | "creativity"
  | "reliability"
  | "modelFit";

export interface PromptScores {
  clarity: number;
  specificity: number;
  structure: number;
  creativity: number;
  reliability: number;
  modelFit: number;
  overall: number;
}

export interface Finding {
  id: string;
  label: string;
  severity: "critical" | "warning" | "tip";
  detail: string;
}

export interface Analysis {
  scores: PromptScores;
  findings: Finding[];
  suggestions: string[];
  wordCount: number;
  readingGrade: string;
  summary: string;
}

export type VariantKey =
  | "concise"
  | "advanced"
  | "creative"
  | "professional"
  | "modelOptimized"
  | "beginner"
  | "expert"
  | "highPrecision";

export interface Variant {
  key: VariantKey;
  label: string;
  description: string;
  prompt: string;
}

export interface SavedPrompt {
  id: string;
  title: string;
  body: string;
  model: ModelId;
  tags: string[];
  collection: string;
  createdAt: number;
  updatedAt: number;
  scoreOverall?: number;
}

export interface Template {
  id: string;
  title: string;
  category: string;
  summary: string;
  body: string;
  tags: string[];
  model: ModelId;
}
