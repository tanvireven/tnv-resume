export type ShowcaseTemplateId =
  | "classic"
  | "modern"
  | "minimal"
  | "executive"
  | "tech"
  | "creative";

export interface ShowcaseTemplateItem {
  id: ShowcaseTemplateId;
  name: string;
  category: string;
  layoutLabel: "Single-column" | "Two-column";
  recommendedFor: string;
  description: string;
  atsConscious: boolean;
  defaultAccent: string;
  fontSummary: string;
}

export interface HeroAccentPreset {
  id: string;
  name: string;
  hex: string;
}

export const HERO_ACCENT_PRESETS: readonly HeroAccentPreset[] = [
  { id: "indigo", name: "Indigo", hex: "#4F46E5" },
  { id: "ocean", name: "Ocean Blue", hex: "#1D4ED8" },
  { id: "emerald", name: "Emerald", hex: "#047857" },
  { id: "slate", name: "Slate", hex: "#334155" },
] as const;

export const SHOWCASE_TEMPLATES: readonly ShowcaseTemplateItem[] = [
  {
    id: "classic",
    name: "Classic",
    category: "Traditional",
    layoutLabel: "Single-column",
    recommendedFor: "Banking, government, administration & corporate roles",
    description:
      "Centered serif nameplate, balanced hairline dividers, and conservative editorial pacing suited for formal applications.",
    atsConscious: true,
    defaultAccent: "#1E3A5F",
    fontSummary: "Libre Baskerville + Source Sans 3",
  },
  {
    id: "modern",
    name: "Modern",
    category: "Contemporary",
    layoutLabel: "Single-column",
    recommendedFor: "Software, IT, product & business professionals",
    description:
      "Crisp left-aligned hierarchy, subtle accent markers, clean date columns, and scannable achievement bullets.",
    atsConscious: true,
    defaultAccent: "#4F46E5",
    fontSummary: "Inter + Inter",
  },
  {
    id: "minimal",
    name: "Minimal",
    category: "Monochrome",
    layoutLabel: "Single-column",
    recommendedFor: "ATS-conscious applications across any industry",
    description:
      "Strictly monochrome black-and-white layout with generous whitespace and zero decorative clutter for clear reading order.",
    atsConscious: true,
    defaultAccent: "#111827",
    fontSummary: "Inter + Inter",
  },
  {
    id: "executive",
    name: "Executive",
    category: "Leadership",
    layoutLabel: "Single-column",
    recommendedFor: "Senior managers, directors & principal leads",
    description:
      "Refined top rule, authoritative serif typography, and a framed executive summary designed for leadership narratives.",
    atsConscious: true,
    defaultAccent: "#374151",
    fontSummary: "Lora + Source Sans 3",
  },
  {
    id: "tech",
    name: "Tech",
    category: "Engineering",
    layoutLabel: "Single-column",
    recommendedFor: "Software engineers, DevOps & systems developers",
    description:
      "Engineering-first structure highlighting technical stack tags, GitHub links, and production project outcomes.",
    atsConscious: true,
    defaultAccent: "#0F766E",
    fontSummary: "Plus Jakarta Sans + JetBrains Mono",
  },
  {
    id: "creative",
    name: "Creative",
    category: "Editorial Sidebar",
    layoutLabel: "Two-column",
    recommendedFor: "Designers, brand strategists & marketing specialists",
    description:
      "Tinted structural sidebar for profile summary, skills, and languages paired with an airy experience column.",
    atsConscious: false,
    defaultAccent: "#6D28D9",
    fontSummary: "Plus Jakarta Sans + Source Sans 3",
  },
] as const;

export const FICTIONAL_DEMO_PROFILE = {
  fullName: "Tanvir Even",
  headline: "Senior Full-Stack Software Engineer",
  email: "tanvir.even@example.com",
  phone: "+8801700000000",
  location: "Rajshahi, Bangladesh",
  website: "tanvireven.example",
  github: "github.com/tanvir-even-demo",
  linkedin: "linkedin.com/in/tanvir-even-demo",
  summary:
    "Software engineer with 6+ years building reliable TypeScript web platforms, relational data pipelines, and accessible design systems for regulated fintech and logistics teams.",
  experience: [
    {
      role: "Lead Frontend Engineer",
      company: "Northbridge Systems (Demo)",
      period: "2023 – Present",
      location: "London",
      bullets: [
        "Architected a modular Next.js workspace reducing client bundle overhead by 34%.",
        "Led WCAG 2.2 AA accessibility remediation across 40+ customer-facing workflows.",
      ],
    },
    {
      role: "Full-Stack Developer",
      company: "Kestrel Logistics Tech (Demo)",
      period: "2020 – 2023",
      location: "Manchester",
      bullets: [
        "Designed PostgreSQL reporting schemas processing 1.2M daily shipment events.",
        "Built automated PDF & Word manifest exporters replacing manual dispatch spreadsheets.",
      ],
    },
  ],
  education: {
    degree: "B.Sc. in Computer Science",
    institution: "University of Leeds (Demo)",
    period: "2016 – 2020",
    grade: "First-Class Honours",
  },
  project: {
    name: "LedgerFlow Open CLI",
    stack: ["TypeScript", "PostgreSQL", "Docker"],
    summary: "Deterministic CSV-to-ledger reconciliation tool with strict Zod schema checks.",
  },
  skills: ["TypeScript", "React", "Next.js", "PostgreSQL", "Node.js", "Tailwind CSS", "Playwright"],
  languages: [
    { name: "English", level: "Native" },
    { name: "French", level: "Working" },
  ],
} as const;

export interface LandingFeatureItem {
  id: string;
  title: string;
  description: string;
  iconKey:
    | "eye"
    | "layout"
    | "palette"
    | "grip"
    | "pdf"
    | "docx"
    | "no-account"
    | "shield"
    | "responsive"
    | "opensource";
}

export const LANDING_FEATURES: readonly LandingFeatureItem[] = [
  {
    id: "live-preview",
    title: "Live A4 & Letter Preview",
    description:
      "See typography, spacing, and multi-page pagination update as you edit—without switching screens.",
    iconKey: "eye",
  },
  {
    id: "templates",
    title: "10 Distinct Templates",
    description:
      "Switch cleanly between Classic, Modern, Minimal, Executive, Tech, Creative, Academic, Graduate, Professional, and Compact.",
    iconKey: "layout",
  },
  {
    id: "customization",
    title: "Custom Colors & Typography",
    description:
      "Pick from WCAG-checked palettes or custom HEX accents, curated font pairings, spacing scales, and margin presets.",
    iconKey: "palette",
  },
  {
    id: "reorder",
    title: "Drag-and-Drop Sections",
    description:
      "Reorder, rename, hide, or add custom sections with pointer drag-and-drop plus full keyboard move controls.",
    iconKey: "grip",
  },
  {
    id: "pdf",
    title: "Searchable PDF Export",
    description:
      "Generates real vector PDFs with selectable text, embedded fonts, clickable links, and zero watermarks.",
    iconKey: "pdf",
  },
  {
    id: "docx",
    title: "Editable Word (DOCX) Export",
    description:
      "Exports genuine editable .docx documents using native Word headings, paragraphs, bullets, tables, and hyperlinks.",
    iconKey: "docx",
  },
  {
    id: "no-account",
    title: "No Account Required",
    description:
      "Open the builder and start writing immediately. No registration walls, no email verification, and no paywalls.",
    iconKey: "no-account",
  },
  {
    id: "privacy",
    title: "Privacy-First Architecture",
    description:
      "Your personal CV stays in browser memory. Nothing is sent to a database, analytics tracker, or external AI service.",
    iconKey: "shield",
  },
  {
    id: "responsive",
    title: "Desktop & Mobile Workspace",
    description:
      "Full three-pane editor on desktop and a clean Edit, Preview, and Customize tab workflow on smaller screens.",
    iconKey: "responsive",
  },
  {
    id: "open-source",
    title: "Free & Open Source",
    description:
      "MIT-licensed codebase built with Next.js and strict TypeScript—auditable on GitHub and free of ads forever.",
    iconKey: "opensource",
  },
] as const;

export const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Choose a template",
    description:
      "Browse single-column, ATS-conscious, academic, technical, or editorial sidebar layouts built for real hiring workflows.",
  },
  {
    step: "02",
    title: "Add your information",
    description:
      "Fill structured sections for experience, education, skills, projects, and custom credentials with instant validation.",
  },
  {
    step: "03",
    title: "Customize your style",
    description:
      "Tune accent colors, typography pairings, margins, page size (A4 or US Letter), and section order without losing text.",
  },
  {
    step: "04",
    title: "Download your CV",
    description:
      "Export a searchable PDF, an editable Word DOCX, and an optional JSON backup directly from your browser.",
  },
] as const;