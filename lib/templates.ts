import { Template } from "./types";

export const CATEGORIES = [
  "Marketing",
  "Sales",
  "Copywriting",
  "Content",
  "Social Media",
  "SEO",
  "Coding",
  "Product",
  "Business",
  "Research",
  "Education",
  "Storytelling",
  "Automation",
  "Image",
  "Video",
  "Resume",
  "Support",
  "Brainstorming",
] as const;

export const TEMPLATES: Template[] = [
  {
    id: "tpl-launch-email",
    title: "Product Launch Email",
    category: "Marketing",
    summary: "High-converting announcement email with a single clear CTA.",
    model: "chatgpt",
    tags: ["email", "launch", "conversion"],
    body: `You are an elite B2B email copywriter.
### Task
Write a product launch email announcing {{product}} to {{audience}}.
### Constraints
- One clear call-to-action: {{cta}}
- Subject line under 50 characters, plus 2 alternates
- 120–160 words, scannable, benefit-led
### Output Format
Subject line(s), preview text, then the email body in markdown.`,
  },
  {
    id: "tpl-cold-outreach",
    title: "Cold Outreach Sequence",
    category: "Sales",
    summary: "Three-touch cold sequence that earns replies, not eye-rolls.",
    model: "chatgpt",
    tags: ["outreach", "sequence", "b2b"],
    body: `You are a top-performing SDR and copywriter.
### Task
Write a 3-email cold sequence to {{persona}} at {{company-type}} selling {{offer}}.
### Constraints
- Each email under 90 words, no jargon, one ask
- Lead with their problem, not our product
### Output Format
Email 1 (intro), Email 2 (value), Email 3 (breakup) — each with subject line.`,
  },
  {
    id: "tpl-blog-outline",
    title: "SEO Blog Outline",
    category: "SEO",
    summary: "Search-intent-driven outline ready to hand to a writer.",
    model: "chatgpt",
    tags: ["seo", "outline", "content"],
    body: `You are a senior SEO content strategist.
### Task
Create a blog outline targeting the keyword "{{keyword}}" for {{audience}}.
### Constraints
- Map sections to search intent
- Include H2/H3 structure, suggested word counts, and 3 FAQ questions
### Output Format
Working title (+2 alternates), meta description, then the full outline.`,
  },
  {
    id: "tpl-viral-hooks",
    title: "Social Hook Generator",
    category: "Social Media",
    summary: "Ten scroll-stopping opening lines for any platform.",
    model: "chatgpt",
    tags: ["hooks", "social", "engagement"],
    body: `You are a viral short-form content strategist.
### Task
Generate 10 distinct hooks for a post about {{topic}} aimed at {{audience}} on {{platform}}.
### Constraints
- Vary the angle: contrarian, curiosity, stat, story, question
- Max 12 words each
### Output Format
Numbered list with a one-word label for the angle of each.`,
  },
  {
    id: "tpl-code-review",
    title: "Senior Code Review",
    category: "Coding",
    summary: "Structured review covering bugs, design, and tests.",
    model: "coding",
    tags: ["review", "quality", "engineering"],
    body: `You are a senior software engineer doing a rigorous code review.
### Task
Review the following {{language}} code for correctness, design, and maintainability.
### Constraints
- Flag bugs first (highest severity), then design, then nits
- Suggest a concrete fix for each issue
- Note any missing test coverage
### Output Format
Grouped findings by severity, then a short summary verdict.

\`\`\`
{{code}}
\`\`\``,
  },
  {
    id: "tpl-prd",
    title: "One-Page PRD",
    category: "Product",
    summary: "Crisp product requirements doc from a rough idea.",
    model: "claude",
    tags: ["prd", "spec", "product"],
    body: `You are a sharp senior product manager.
<task>Turn this idea into a one-page PRD: {{idea}}</task>
<constraints>
- Include: problem, target user, goals, non-goals, key requirements, success metrics, risks
- Be decisive; no hedging
</constraints>
<format>Clean markdown with the sections above as headings.</format>`,
  },
  {
    id: "tpl-strategy",
    title: "GTM Strategy Brief",
    category: "Business",
    summary: "Go-to-market plan structured for execution.",
    model: "chatgpt",
    tags: ["gtm", "strategy", "launch"],
    body: `You are a strategy consultant.
### Task
Build a go-to-market brief for {{product}} targeting {{market}}.
### Constraints
- Cover positioning, ICP, channels, pricing hypothesis, 30/60/90 plan
- Be specific and prioritized, not exhaustive
### Output Format
Executive summary, then sections above, ending with the top 3 bets.`,
  },
  {
    id: "tpl-research-synth",
    title: "Research Synthesis",
    category: "Research",
    summary: "Compare options and synthesize a recommendation.",
    model: "research",
    tags: ["research", "synthesis", "compare"],
    body: `You are a rigorous research analyst.
### Task
Research {{question}} and synthesize the current state.
### Constraints
- Require sources/citations for each claim
- Compare at least 3 perspectives in a table
- Flag confidence level (high/med/low) per finding
### Output Format
Summary verdict, comparison table, key findings, open questions.`,
  },
  {
    id: "tpl-lesson",
    title: "Lesson Plan",
    category: "Education",
    summary: "Structured lesson with objectives and assessment.",
    model: "chatgpt",
    tags: ["teaching", "lesson", "curriculum"],
    body: `You are an expert educator.
### Task
Design a lesson teaching {{concept}} to {{level}} learners.
### Constraints
- Include learning objectives, a hook, core explanation, an activity, and a check-for-understanding
- Use one concrete analogy
### Output Format
Markdown with the sections above; keep it to one page.`,
  },
  {
    id: "tpl-story",
    title: "Short Story Engine",
    category: "Storytelling",
    summary: "Generate a vivid short story from a premise.",
    model: "claude",
    tags: ["fiction", "narrative", "creative"],
    body: `You are an award-winning short-fiction writer.
<task>Write a {{length}}-word short story from this premise: {{premise}}</task>
<constraints>
- Show, don't tell; one strong central image
- {{tone}} tone, present a clear emotional turn
</constraints>
<format>Title, then the story. No explanation after.</format>`,
  },
  {
    id: "tpl-automation",
    title: "Workflow Automation Spec",
    category: "Automation",
    summary: "Translate a manual process into an automatable spec.",
    model: "coding",
    tags: ["automation", "workflow", "ops"],
    body: `You are a workflow automation architect.
### Task
Turn this manual process into an automation spec: {{process}}
### Constraints
- Define triggers, steps, inputs/outputs, and failure handling
- Note which steps need human approval
### Output Format
Trigger → numbered steps → edge cases → tools required.`,
  },
  {
    id: "tpl-midjourney-hero",
    title: "Hero Image (Midjourney)",
    category: "Image",
    summary: "Comma-separated visual prompt with params.",
    model: "midjourney",
    tags: ["image", "hero", "visual"],
    body: `{{subject}}, {{environment}}, cinematic volumetric lighting, ultra-detailed, 35mm, shallow depth of field, {{mood}} mood, professional color grade --ar 16:9 --style raw --v 6`,
  },
  {
    id: "tpl-video-shot",
    title: "Cinematic Video Shot",
    category: "Video",
    summary: "Director-style brief for a generated video clip.",
    model: "video",
    tags: ["video", "cinematic", "motion"],
    body: `Subject: {{subject}}
Action: {{action}}
Camera: slow dolly-in, shallow depth of field, 24fps
Lighting: {{lighting}}, atmospheric
Style: photoreal, cinematic, coherent motion
Avoid: warping, flicker, text artifacts`,
  },
  {
    id: "tpl-resume-bullet",
    title: "Resume Impact Bullets",
    category: "Resume",
    summary: "Rewrite duties into quantified achievements.",
    model: "chatgpt",
    tags: ["resume", "career", "writing"],
    body: `You are an expert resume writer.
### Task
Rewrite these responsibilities into impact bullets for a {{role}} role: {{bullets}}
### Constraints
- Start each with a strong verb; quantify outcomes
- Mirror language from the target job: {{job}}
### Output Format
3–5 polished bullets in markdown.`,
  },
  {
    id: "tpl-support-reply",
    title: "Support Reply Composer",
    category: "Support",
    summary: "Empathetic, on-brand customer support response.",
    model: "chatgpt",
    tags: ["support", "cx", "email"],
    body: `You are a senior customer support specialist.
### Task
Write a reply to this customer message: {{message}}
### Constraints
- Acknowledge, empathize, resolve, set expectations
- {{brand-tone}} tone; never over-promise
### Output Format
The reply only, ready to send.`,
  },
  {
    id: "tpl-brainstorm",
    title: "Divergent Brainstorm",
    category: "Brainstorming",
    summary: "Generate a wide, non-obvious set of ideas.",
    model: "chatgpt",
    tags: ["ideas", "brainstorm", "divergent"],
    body: `You are a creative strategist who avoids obvious answers.
### Task
Generate 15 ideas for {{challenge}}.
### Constraints
- Group into 3 themes; include at least 3 unconventional ideas
- One line each, no explanation
### Output Format
Themed, numbered list, then star your top pick.`,
  },
];
