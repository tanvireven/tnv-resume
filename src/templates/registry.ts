import { getTemplateDefaultCustomization } from "@/features/cv/defaults/customization";
import {
  TEMPLATE_IDS,
  type CVTemplateDefinition,
  type SectionKey,
  type TemplateCategory,
  type TemplateId,
} from "@/features/cv/types/cv";

export const CORE_IMPLEMENTED_TEMPLATE_IDS: ReadonlySet<TemplateId> = new Set<TemplateId>(
  TEMPLATE_IDS
);

export const CREATIVE_SIDEBAR_SECTIONS: readonly SectionKey[] = [
  "skills",
  "languages",
  "certifications",
  "awards",
  "interests",
] as const;

export const TEMPLATE_CATEGORY_LABELS: Record<TemplateCategory, string> = {
  traditional: "Traditional",
  modern: "Modern",
  minimal: "Minimal",
  executive: "Executive",
  technical: "Technical",
  creative: "Creative",
  academic: "Academic",
  "entry-level": "Graduate",
};

export const TEMPLATE_REGISTRY: Record<TemplateId, CVTemplateDefinition> = {
  classic: {
    id: "classic",
    name: "Classic",
    description:
      "Traditional single-column editorial structure with a centered serif nameplate, classic hairline rules, and formal pacing.",
    recommendedFor: "Government, banking, legal, administration, and corporate applications",
    category: "traditional",
    layout: "single-column",
    defaultCustomization: getTemplateDefaultCustomization("classic"),
    supportedFeatures: {
      supportsPhoto: false,
      supportsSidebarColor: false,
      supportsHeaderAlignment: true,
      supportsColumnRatio: false,
      atsConscious: true,
      docxMode: "native-single",
    },
  },
  modern: {
    id: "modern",
    name: "Modern",
    description:
      "Contemporary left-aligned typography, crisp vertical accent section bars, structured date columns, and clean pill tags.",
    recommendedFor: "Software, IT, product management, consulting, and business roles",
    category: "modern",
    layout: "single-column",
    defaultCustomization: getTemplateDefaultCustomization("modern"),
    supportedFeatures: {
      supportsPhoto: true,
      supportsSidebarColor: false,
      supportsHeaderAlignment: true,
      supportsColumnRatio: false,
      atsConscious: true,
      docxMode: "native-single",
    },
  },
  minimal: {
    id: "minimal",
    name: "Minimal",
    description:
      "Strict monochrome black-and-white single-column design with generous breathing room and zero decorative clutter.",
    recommendedFor: "ATS-conscious applications across corporate, technical, and operations roles",
    category: "minimal",
    layout: "single-column",
    defaultCustomization: getTemplateDefaultCustomization("minimal"),
    supportedFeatures: {
      supportsPhoto: false,
      supportsSidebarColor: false,
      supportsHeaderAlignment: true,
      supportsColumnRatio: false,
      atsConscious: true,
      docxMode: "native-single",
    },
  },
  executive: {
    id: "executive",
    name: "Executive",
    description:
      "Distinguished editorial hierarchy with a refined top rule, authoritative serif headings, and a framed leadership summary.",
    recommendedFor: "Senior managers, directors, principals, and executive leadership candidates",
    category: "executive",
    layout: "single-column",
    defaultCustomization: getTemplateDefaultCustomization("executive"),
    supportedFeatures: {
      supportsPhoto: false,
      supportsSidebarColor: false,
      supportsHeaderAlignment: true,
      supportsColumnRatio: false,
      atsConscious: true,
      docxMode: "native-single",
    },
  },
  tech: {
    id: "tech",
    name: "Tech",
    description:
      "Engineering-focused layout spotlighting technical stacks, GitHub links, monospace stack labels, and production projects.",
    recommendedFor: "Software engineers, full-stack developers, DevOps, and systems specialists",
    category: "technical",
    layout: "single-column",
    defaultCustomization: getTemplateDefaultCustomization("tech"),
    supportedFeatures: {
      supportsPhoto: true,
      supportsSidebarColor: false,
      supportsHeaderAlignment: true,
      supportsColumnRatio: false,
      atsConscious: true,
      docxMode: "native-single",
    },
  },
  creative: {
    id: "creative",
    name: "Creative",
    description:
      "Tinted structural two-column sidebar for portrait, contact details, skills, and languages paired with a spacious work column.",
    recommendedFor: "Designers, brand strategists, content leads, and marketing professionals",
    category: "creative",
    layout: "two-column",
    sidebarSections: [...CREATIVE_SIDEBAR_SECTIONS],
    defaultCustomization: getTemplateDefaultCustomization("creative"),
    supportedFeatures: {
      supportsPhoto: true,
      supportsSidebarColor: true,
      supportsHeaderAlignment: false,
      supportsColumnRatio: true,
      atsConscious: false,
      docxMode: "native-two-column-fallback",
    },
  },
  academic: {
    id: "academic",
    name: "Academic",
    description:
      "Scholarly multi-page CV format tailored for research experience, publications, conferences, teaching, and institutional honors.",
    recommendedFor: "Researchers, lecturers, graduate school applicants, and academic fellows",
    category: "academic",
    layout: "single-column",
    defaultCustomization: getTemplateDefaultCustomization("academic"),
    supportedFeatures: {
      supportsPhoto: false,
      supportsSidebarColor: false,
      supportsHeaderAlignment: true,
      supportsColumnRatio: false,
      atsConscious: true,
      docxMode: "native-single",
    },
  },
  graduate: {
    id: "graduate",
    name: "Graduate",
    description:
      "Education-forward structure emphasizing degrees, CGPA, coursework, academic projects, internships, and early achievements.",
    recommendedFor: "University students, fresh CSE/engineering graduates, and entry-level applicants",
    category: "entry-level",
    layout: "single-column",
    defaultCustomization: getTemplateDefaultCustomization("graduate"),
    supportedFeatures: {
      supportsPhoto: true,
      supportsSidebarColor: false,
      supportsHeaderAlignment: true,
      supportsColumnRatio: false,
      atsConscious: true,
      docxMode: "native-single",
    },
  },
  professional: {
    id: "professional",
    name: "Professional",
    description:
      "Balanced corporate presentation with a subtle header band, clear right-aligned timelines, and structured skill groupings.",
    recommendedFor: "Experienced professionals across finance, operations, HR, and management",
    category: "modern",
    layout: "single-column",
    defaultCustomization: getTemplateDefaultCustomization("professional"),
    supportedFeatures: {
      supportsPhoto: true,
      supportsSidebarColor: false,
      supportsHeaderAlignment: true,
      supportsColumnRatio: false,
      atsConscious: true,
      docxMode: "native-single",
    },
  },
  compact: {
    id: "compact",
    name: "Compact",
    description:
      "Space-efficient single-column layout calibrated with tighter margins and readable typography to fit concise one-page resumes.",
    recommendedFor: "Candidates targeting a crisp one-page resume without sacrificing readability",
    category: "minimal",
    layout: "single-column",
    defaultCustomization: getTemplateDefaultCustomization("compact"),
    supportedFeatures: {
      supportsPhoto: false,
      supportsSidebarColor: false,
      supportsHeaderAlignment: true,
      supportsColumnRatio: false,
      atsConscious: true,
      docxMode: "native-single",
    },
  },
};

export const TEMPLATE_LIST: readonly CVTemplateDefinition[] = TEMPLATE_IDS.map(
  (id) => TEMPLATE_REGISTRY[id]
);

export function getTemplateDefinition(templateId: TemplateId): CVTemplateDefinition {
  return TEMPLATE_REGISTRY[templateId];
}

export function isValidTemplateId(value: string | null | undefined): value is TemplateId {
  if (!value) return false;
  return Object.prototype.hasOwnProperty.call(TEMPLATE_REGISTRY, value);
}