import type {
  CoreSectionKey,
  CVColors,
  DocumentThemePreset,
  FontFamilyId,
} from "@/features/cv/types/cv";

export interface ColorPalettePreset {
  id: string;
  name: string;
  colors: CVColors;
}

export const COLOR_PALETTE_PRESETS: readonly ColorPalettePreset[] = [
  {
    id: "midnight",
    name: "Midnight",
    colors: {
      primary: "#1E293B",
      heading: "#0F172A",
      body: "#334155",
      muted: "#64748B",
      background: "#FFFFFF",
      sidebar: "#F1F5F9",
    },
  },
  {
    id: "ocean-blue",
    name: "Ocean Blue",
    colors: {
      primary: "#1D4ED8",
      heading: "#0F172A",
      body: "#1F2937",
      muted: "#526071",
      background: "#FFFFFF",
      sidebar: "#EFF6FF",
    },
  },
  {
    id: "emerald",
    name: "Emerald",
    colors: {
      primary: "#047857",
      heading: "#064E3B",
      body: "#1F2937",
      muted: "#4B5563",
      background: "#FFFFFF",
      sidebar: "#ECFDF5",
    },
  },
  {
    id: "royal-purple",
    name: "Royal Purple",
    colors: {
      primary: "#4F46E5",
      heading: "#1E1B4B",
      body: "#1F2937",
      muted: "#525866",
      background: "#FFFFFF",
      sidebar: "#EEF2FF",
    },
  },
  {
    id: "burgundy",
    name: "Burgundy",
    colors: {
      primary: "#881337",
      heading: "#1F2937",
      body: "#27272A",
      muted: "#52525B",
      background: "#FFFFFF",
      sidebar: "#FFF1F2",
    },
  },
  {
    id: "slate",
    name: "Slate",
    colors: {
      primary: "#334155",
      heading: "#111827",
      body: "#374151",
      muted: "#6B7280",
      background: "#FFFFFF",
      sidebar: "#F8FAFC",
    },
  },
  {
    id: "forest",
    name: "Forest",
    colors: {
      primary: "#166534",
      heading: "#14532D",
      body: "#1F2937",
      muted: "#4B5563",
      background: "#FFFFFF",
      sidebar: "#F0FDF4",
    },
  },
  {
    id: "warm-sand",
    name: "Warm Sand",
    colors: {
      primary: "#92400E",
      heading: "#292524",
      body: "#3F3A36",
      muted: "#57534E",
      background: "#FFFFFF",
      sidebar: "#FAF5EE",
    },
  },
  {
    id: "monochrome",
    name: "Monochrome",
    colors: {
      primary: "#111827",
      heading: "#111827",
      body: "#1F2937",
      muted: "#4B5563",
      background: "#FFFFFF",
      sidebar: "#F3F4F6",
    },
  },
  {
    id: "teal",
    name: "Teal",
    colors: {
      primary: "#0F766E",
      heading: "#134E4A",
      body: "#1F2937",
      muted: "#4B5563",
      background: "#FFFFFF",
      sidebar: "#F0FDFA",
    },
  },
] as const;

export interface FontCatalogItem {
  id: FontFamilyId;
  label: string;
  category: "Sans-serif" | "Serif" | "Monospace";
  cssVariable: string;
  pdfFamily: string;
  docxFontName: string;
}

export const FONT_CATALOG: readonly FontCatalogItem[] = [
  {
    id: "inter",
    label: "Inter",
    category: "Sans-serif",
    cssVariable: "var(--font-doc-inter)",
    pdfFamily: "Inter",
    docxFontName: "Calibri",
  },
  {
    id: "source-sans-3",
    label: "Source Sans 3",
    category: "Sans-serif",
    cssVariable: "var(--font-doc-source)",
    pdfFamily: "SourceSans3",
    docxFontName: "Calibri",
  },
  {
    id: "plus-jakarta-sans",
    label: "Plus Jakarta Sans",
    category: "Sans-serif",
    cssVariable: "var(--font-doc-jakarta)",
    pdfFamily: "PlusJakartaSans",
    docxFontName: "Segoe UI",
  },
  {
    id: "lora",
    label: "Lora",
    category: "Serif",
    cssVariable: "var(--font-doc-lora)",
    pdfFamily: "Lora",
    docxFontName: "Georgia",
  },
  {
    id: "libre-baskerville",
    label: "Libre Baskerville",
    category: "Serif",
    cssVariable: "var(--font-doc-baskerville)",
    pdfFamily: "LibreBaskerville",
    docxFontName: "Georgia",
  },
  {
    id: "jetbrains-mono",
    label: "JetBrains Mono",
    category: "Monospace",
    cssVariable: "var(--font-doc-mono)",
    pdfFamily: "JetBrainsMono",
    docxFontName: "Consolas",
  },
] as const;

export const FONT_MAP: Record<FontFamilyId, FontCatalogItem> = {
  inter: FONT_CATALOG[0]!,
  "source-sans-3": FONT_CATALOG[1]!,
  "plus-jakarta-sans": FONT_CATALOG[2]!,
  lora: FONT_CATALOG[3]!,
  "libre-baskerville": FONT_CATALOG[4]!,
  "jetbrains-mono": FONT_CATALOG[5]!,
};

export interface DocumentThemeDefinition {
  id: DocumentThemePreset;
  label: string;
  description: string;
  colors?: CVColors;
}

export const DOCUMENT_THEME_PRESETS: readonly DocumentThemeDefinition[] = [
  {
    id: "template-default",
    label: "Template Default",
    description: "Restores the selected template's balanced color system.",
  },
  {
    id: "classic-light",
    label: "Classic Light",
    description: "Crisp white paper with formal navy headings and neutral ink.",
    colors: {
      primary: "#1E3A5F",
      heading: "#111827",
      body: "#1F2937",
      muted: "#4B5563",
      background: "#FFFFFF",
      sidebar: "#F8FAFC",
    },
  },
  {
    id: "professional-neutral",
    label: "Professional Neutral",
    description: "Slate accents on warm paper tones suited for corporate CVs.",
    colors: {
      primary: "#334155",
      heading: "#0F172A",
      body: "#27272A",
      muted: "#52525B",
      background: "#FFFFFF",
      sidebar: "#F4F5F7",
    },
  },
  {
    id: "modern-accent",
    label: "Modern Accent",
    description: "Refined indigo highlights with clean charcoal typography.",
    colors: {
      primary: "#4F46E5",
      heading: "#111827",
      body: "#1F2937",
      muted: "#4B5563",
      background: "#FFFFFF",
      sidebar: "#EEF2FF",
    },
  },
  {
    id: "monochrome",
    label: "Monochrome",
    description: "Strict high-contrast black and neutral grey for clean print.",
    colors: {
      primary: "#111827",
      heading: "#111827",
      body: "#1F2937",
      muted: "#4B5563",
      background: "#FFFFFF",
      sidebar: "#F3F4F6",
    },
  },
] as const;

export interface CoreSectionMetadata {
  key: CoreSectionKey;
  label: string;
  shortLabel: string;
  group: "core" | "additional";
  description: string;
}

export const CORE_SECTION_METADATA: Record<CoreSectionKey, CoreSectionMetadata> = {
  summary: {
    key: "summary",
    label: "Professional Summary",
    shortLabel: "Summary",
    group: "core",
    description: "Concise overview of your background, focus areas, and key impact.",
  },
  experience: {
    key: "experience",
    label: "Work Experience",
    shortLabel: "Experience",
    group: "core",
    description: "Roles, organizations, timelines, and measurable achievements.",
  },
  education: {
    key: "education",
    label: "Education",
    shortLabel: "Education",
    group: "core",
    description: "Degrees, institutions, grades/CGPA, and relevant coursework.",
  },
  skills: {
    key: "skills",
    label: "Skills",
    shortLabel: "Skills",
    group: "core",
    description: "Grouped technical skills, tools, frameworks, and soft skills.",
  },
  projects: {
    key: "projects",
    label: "Projects",
    shortLabel: "Projects",
    group: "core",
    description: "Notable builds, technologies used, live URLs, and GitHub links.",
  },
  certifications: {
    key: "certifications",
    label: "Certifications",
    shortLabel: "Certifications",
    group: "core",
    description: "Professional licenses, credentials, and verification links.",
  },
  languages: {
    key: "languages",
    label: "Languages",
    shortLabel: "Languages",
    group: "core",
    description: "Spoken and written languages with honest proficiency tiers.",
  },
  awards: {
    key: "awards",
    label: "Awards & Honors",
    shortLabel: "Awards",
    group: "additional",
    description: "Scholarships, competitions, and institutional recognitions.",
  },
  publications: {
    key: "publications",
    label: "Publications",
    shortLabel: "Publications",
    group: "additional",
    description: "Journals, papers, articles, and authored technical work.",
  },
  research: {
    key: "research",
    label: "Research Experience",
    shortLabel: "Research",
    group: "additional",
    description: "Academic labs, thesis work, and funded research projects.",
  },
  volunteer: {
    key: "volunteer",
    label: "Volunteer Experience",
    shortLabel: "Volunteer",
    group: "additional",
    description: "Community programs, pro-bono work, and nonprofit service.",
  },
  leadership: {
    key: "leadership",
    label: "Leadership",
    shortLabel: "Leadership",
    group: "additional",
    description: "Societies, clubs, committees, and mentoring roles.",
  },
  training: {
    key: "training",
    label: "Training & Workshops",
    shortLabel: "Training",
    group: "additional",
    description: "Bootcamps, technical workshops, and continuing education.",
  },
  conferences: {
    key: "conferences",
    label: "Conferences & Talks",
    shortLabel: "Conferences",
    group: "additional",
    description: "Presentations, panels, and conference participation.",
  },
  memberships: {
    key: "memberships",
    label: "Professional Memberships",
    shortLabel: "Memberships",
    group: "additional",
    description: "Engineering societies, industry bodies, and associations.",
  },
  interests: {
    key: "interests",
    label: "Interests",
    shortLabel: "Interests",
    group: "additional",
    description: "Optional professional or personal areas of curiosity.",
  },
  references: {
    key: "references",
    label: "References",
    shortLabel: "References",
    group: "additional",
    description: "Professional or academic referees when requested by an employer.",
  },
};

export const DEFAULT_SECTION_ORDER: readonly CoreSectionKey[] = [
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "languages",
  "awards",
  "publications",
  "research",
  "volunteer",
  "leadership",
  "training",
  "conferences",
  "memberships",
  "interests",
  "references",
] as const;

export const DEFAULT_HIDDEN_SECTIONS: readonly CoreSectionKey[] = [
  "awards",
  "publications",
  "research",
  "volunteer",
  "leadership",
  "training",
  "conferences",
  "memberships",
  "interests",
  "references",
] as const;