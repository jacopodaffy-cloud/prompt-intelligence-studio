import { ModelId } from "./types";

export interface ModelProfile {
  id: ModelId;
  name: string;
  vendor: string;
  blurb: string;
  strengths: string[];
  // Guidance injected into generated prompts so output is model-aware.
  guidance: string;
  // Style of optimization the model rewards.
  prefersStructure: boolean;
  isVisual: boolean;
  accent: string;
}

export const MODELS: Record<ModelId, ModelProfile> = {
  chatgpt: {
    id: "chatgpt",
    name: "ChatGPT",
    vendor: "OpenAI",
    blurb: "Versatile generalist, strong with explicit role + format instructions.",
    strengths: ["instruction following", "structured output", "tool reasoning"],
    guidance:
      "Lead with a crisp role line. Use numbered steps and explicit output formatting. State the deliverable up front.",
    prefersStructure: true,
    isVisual: false,
    accent: "#54f0c8",
  },
  claude: {
    id: "claude",
    name: "Claude",
    vendor: "Anthropic",
    blurb: "Excels with rich context, XML-tagged sections, and nuanced reasoning.",
    strengths: ["long context", "nuance", "careful reasoning", "safety"],
    guidance:
      "Wrap distinct sections in lightweight tags (e.g. <context>, <task>, <format>). Give it room to think before answering.",
    prefersStructure: true,
    isVisual: false,
    accent: "#c89bff",
  },
  gemini: {
    id: "gemini",
    name: "Gemini",
    vendor: "Google",
    blurb: "Strong multimodal + factual grounding; rewards concrete examples.",
    strengths: ["multimodal", "grounding", "concise synthesis"],
    guidance:
      "Be concrete and example-driven. Specify sources/grounding expectations and a tight output schema.",
    prefersStructure: true,
    isVisual: false,
    accent: "#7cc4ff",
  },
  midjourney: {
    id: "midjourney",
    name: "Midjourney",
    vendor: "Midjourney",
    blurb: "Image model — comma-separated descriptors, style refs, and params.",
    strengths: ["aesthetics", "style control", "composition"],
    guidance:
      "Use comma-separated visual descriptors: subject, environment, lighting, lens, mood, style. End with params like --ar 16:9 --style raw.",
    prefersStructure: false,
    isVisual: true,
    accent: "#ff9bd2",
  },
  image: {
    id: "image",
    name: "Image Models",
    vendor: "DALL·E / SDXL / Imagen",
    blurb: "Generic image generation — descriptive scene + style + constraints.",
    strengths: ["photoreal", "illustration", "composition"],
    guidance:
      "Describe subject, setting, lighting, color palette, camera/lens, and artistic style. Add explicit negatives (what to avoid).",
    prefersStructure: false,
    isVisual: true,
    accent: "#ffb86b",
  },
  video: {
    id: "video",
    name: "Video Models",
    vendor: "Sora / Veo / Runway",
    blurb: "Motion-aware — describe shot, camera movement, pacing, and continuity.",
    strengths: ["motion", "cinematics", "continuity"],
    guidance:
      "Describe the shot as a director would: subject + action, camera movement, lens, duration, lighting, pacing, and scene continuity.",
    prefersStructure: false,
    isVisual: true,
    accent: "#ff7a7a",
  },
  coding: {
    id: "coding",
    name: "Coding Assistants",
    vendor: "Copilot / Cursor / Claude Code",
    blurb: "Rewards precise specs, constraints, language/runtime, and test criteria.",
    strengths: ["code generation", "refactoring", "debugging"],
    guidance:
      "State language, framework, runtime, and constraints. Define inputs/outputs, edge cases, and how success is tested.",
    prefersStructure: true,
    isVisual: false,
    accent: "#8affc1",
  },
  research: {
    id: "research",
    name: "Research Assistants",
    vendor: "Perplexity / Deep Research",
    blurb: "Rewards scoping, source requirements, and structured synthesis.",
    strengths: ["synthesis", "citations", "comparison"],
    guidance:
      "Scope the question, require citations/sources, define the comparison frame, and ask for a structured synthesis with confidence levels.",
    prefersStructure: true,
    isVisual: false,
    accent: "#9bdcff",
  },
};

export const MODEL_LIST = Object.values(MODELS);
