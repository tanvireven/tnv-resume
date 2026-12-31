import { z } from "zod";
import {
  CORE_SECTION_KEYS,
  CV_SCHEMA_VERSION,
  FONT_FAMILY_IDS,
  LANGUAGE_PROFICIENCY_LEVELS,
  TEMPLATE_IDS,
  type MonthYearDate,
} from "@/features/cv/types/cv";
import { isSafeOptionalUrl } from "@/features/cv/utils/sanitize";

const HEX_COLOR_REGEX = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;
const ALLOWED_PHOTO_DATA_URL_REGEX = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const MAX_PHOTO_DATA_URL_LENGTH = 2_800_000; // ~2 MB decoded image cap

export function isEndDateBeforeStartDate(
  start: MonthYearDate,
  end: MonthYearDate,
  isCurrent = false
): boolean {
  if (isCurrent) return false;
  if (start.year === null || end.year === null) return false;
  if (end.year < start.year) return true;
  if (end.year > start.year) return false;
  if (start.month !== null && end.month !== null) {
    return end.month < start.month;
  }
  return false;
}

export const monthYearDateSchema = z.object({
  year: z.number().int().min(1940).max(2100).nullable(),
  month: z.number().int().min(1).max(12).nullable(),
});

export const safeOptionalUrlSchema = z
  .string()
  .trim()
  .max(500, "URL is too long.")
  .refine(isSafeOptionalUrl, "Enter a valid http(s) URL without unsafe characters.");

export const optionalEmailSchema = z
  .string()
  .trim()
  .max(254, "Email address is too long.")
  .refine(
    (val) => val.length === 0 || z.string().email().safeParse(val).success,
    "Enter a valid email address."
  );

export const customLinkSchema = z.object({
  id: z.string().min(1).max(100),
  label: z.string().trim().max(60),
  url: safeOptionalUrlSchema,
});

export const profilePhotoSchema = z.object({
  dataUrl: z
    .string()
    .max(MAX_PHOTO_DATA_URL_LENGTH, "Processed image is too large.")
    .refine(
      (val) => ALLOWED_PHOTO_DATA_URL_REGEX.test(val),
      "Only PNG, JPEG, or WebP local image data is supported."
    ),
  shape: z.enum(["circle", "rounded", "square"]),
  alt: z.string().trim().max(160),
});

export const personalInfoSchema = z.object({
  fullName: z.string().trim().max(120, "Name must be 120 characters or fewer."),
  headline: z.string().trim().max(160, "Headline must be 160 characters or fewer."),
  email: optionalEmailSchema,
  phone: z.string().trim().max(40, "Phone number is too long."),
  address: z.string().trim().max(200),
  city: z.string().trim().max(100),
  country: z.string().trim().max(100),
  postalCode: z.string().trim().max(30),
  website: safeOptionalUrlSchema,
  linkedin: safeOptionalUrlSchema,
  github: safeOptionalUrlSchema,
  portfolio: safeOptionalUrlSchema,
  customLinks: z.array(customLinkSchema).max(10),
  photo: profilePhotoSchema.nullable(),
  showOptionalPersonalFields: z.boolean(),
  nationality: z.string().trim().max(80),
  dateOfBirth: z.string().trim().max(40),
});

export const experienceEntrySchema = z
  .object({
    id: z.string().min(1).max(100),
    jobTitle: z.string().trim().max(140),
    company: z.string().trim().max(140),
    employmentType: z.string().trim().max(60),
    location: z.string().trim().max(120),
    startDate: monthYearDateSchema,
    endDate: monthYearDateSchema,
    isCurrent: z.boolean(),
    description: z.string().max(3000),
    highlights: z.array(z.string().max(600)).max(25),
  })
  .superRefine((entry, ctx) => {
    if (isEndDateBeforeStartDate(entry.startDate, entry.endDate, entry.isCurrent)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endDate"],
        message: "End date cannot be earlier than start date.",
      });
    }
  });

export const educationEntrySchema = z
  .object({
    id: z.string().min(1).max(100),
    institution: z.string().trim().max(160),
    degree: z.string().trim().max(140),
    fieldOfStudy: z.string().trim().max(140),
    location: z.string().trim().max(120),
    startDate: monthYearDateSchema,
    graduationDate: monthYearDateSchema,
    isCurrent: z.boolean(),
    grade: z.string().trim().max(60),
    coursework: z.string().max(600),
    description: z.string().max(2000),
  })
  .superRefine((entry, ctx) => {
    if (isEndDateBeforeStartDate(entry.startDate, entry.graduationDate, entry.isCurrent)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["graduationDate"],
        message: "Graduation date cannot be earlier than start date.",
      });
    }
  });

export const skillItemSchema = z.object({
  id: z.string().min(1).max(100),
  name: z.string().trim().max(80),
  level: z.enum(["beginner", "intermediate", "advanced", "expert"]).optional(),
});

export const skillGroupSchema = z.object({
  id: z.string().min(1).max(100),
  category: z.string().trim().max(80),
  items: z.array(skillItemSchema).max(50),
});

export const projectEntrySchema = z
  .object({
    id: z.string().min(1).max(100),
    name: z.string().trim().max(140),
    role: z.string().trim().max(120),
    technologies: z.array(z.string().trim().max(60)).max(30),
    startDate: monthYearDateSchema,
    endDate: monthYearDateSchema,
    isCurrent: z.boolean(),
    projectUrl: safeOptionalUrlSchema,
    githubUrl: safeOptionalUrlSchema,
    description: z.string().max(2500),
    highlights: z.array(z.string().max(600)).max(20),
  })
  .superRefine((entry, ctx) => {
    if (isEndDateBeforeStartDate(entry.startDate, entry.endDate, entry.isCurrent)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endDate"],
        message: "End date cannot be earlier than start date.",
      });
    }
  });

export const certificationEntrySchema = z
  .object({
    id: z.string().min(1).max(100),
    name: z.string().trim().max(160),
    issuer: z.string().trim().max(140),
    issueDate: monthYearDateSchema,
    expirationDate: monthYearDateSchema,
    credentialId: z.string().trim().max(100),
    credentialUrl: safeOptionalUrlSchema,
  })
  .superRefine((entry, ctx) => {
    if (isEndDateBeforeStartDate(entry.issueDate, entry.expirationDate, false)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["expirationDate"],
        message: "Expiration date cannot be earlier than issue date.",
      });
    }
  });

export const languageEntrySchema = z.object({
  id: z.string().min(1).max(100),
  language: z.string().trim().max(80),
  proficiency: z.enum(LANGUAGE_PROFICIENCY_LEVELS),
});

export const awardEntrySchema = z.object({
  id: z.string().min(1).max(100),
  title: z.string().trim().max(160),
  issuer: z.string().trim().max(140),
  date: monthYearDateSchema,
  description: z.string().max(1500),
});

export const publicationEntrySchema = z.object({
  id: z.string().min(1).max(100),
  title: z.string().trim().max(220),
  publisher: z.string().trim().max(160),
  authors: z.string().trim().max(240),
  date: monthYearDateSchema,
  url: safeOptionalUrlSchema,
  summary: z.string().max(2000),
});

export const activityEntrySchema = z
  .object({
    id: z.string().min(1).max(100),
    title: z.string().trim().max(160),
    organization: z.string().trim().max(160),
    location: z.string().trim().max(120),
    startDate: monthYearDateSchema,
    endDate: monthYearDateSchema,
    isCurrent: z.boolean(),
    description: z.string().max(2000),
    highlights: z.array(z.string().max(600)).max(20),
  })
  .superRefine((entry, ctx) => {
    if (isEndDateBeforeStartDate(entry.startDate, entry.endDate, entry.isCurrent)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endDate"],
        message: "End date cannot be earlier than start date.",
      });
    }
  });

export const referenceEntrySchema = z.object({
  id: z.string().min(1).max(100),
  name: z.string().trim().max(120),
  role: z.string().trim().max(140),
  organization: z.string().trim().max(140),
  email: optionalEmailSchema,
  phone: z.string().trim().max(40),
  relationship: z.string().trim().max(120),
});

export const customSectionItemSchema = z.object({
  id: z.string().min(1).max(100),
  title: z.string().trim().max(160),
  subtitle: z.string().trim().max(160),
  dateRange: z.string().trim().max(80),
  description: z.string().max(2000),
  highlights: z.array(z.string().max(600)).max(20),
});

export const customSectionSchema = z.object({
  id: z.string().min(1).max(100),
  title: z.string().trim().min(1, "Section title is required.").max(80),
  items: z.array(customSectionItemSchema).max(40),
});

const hexColorSchema = z
  .string()
  .trim()
  .regex(HEX_COLOR_REGEX, "Color must be a valid HEX code (e.g. #4F46E5).");

export const cvCustomizationSchema = z.object({
  documentTheme: z.enum([
    "template-default",
    "classic-light",
    "professional-neutral",
    "modern-accent",
    "monochrome",
  ]),
  colors: z.object({
    primary: hexColorSchema,
    heading: hexColorSchema,
    body: hexColorSchema,
    muted: hexColorSchema,
    background: hexColorSchema,
    sidebar: hexColorSchema,
  }),
  typography: z.object({
    headingFont: z.enum(FONT_FAMILY_IDS),
    bodyFont: z.enum(FONT_FAMILY_IDS),
    fontSizeScale: z.enum(["sm", "md", "lg"]),
    headingWeight: z.enum(["semibold", "bold"]),
    lineHeight: z.enum(["tight", "normal", "relaxed"]),
    letterSpacing: z.enum(["tight", "normal", "wide"]),
  }),
  layout: z.object({
    pageSize: z.enum(["a4", "letter"]),
    marginPreset: z.enum(["compact", "normal", "spacious"]),
    sectionSpacing: z.enum(["compact", "normal", "spacious"]),
    sidebarRatio: z.union([z.literal(28), z.literal(32), z.literal(36)]),
    headerAlignment: z.enum(["left", "center"]),
    showDividers: z.boolean(),
    showIcons: z.boolean(),
    showPhoto: z.boolean(),
    bulletStyle: z.enum(["disc", "dash", "square"]),
    skillDisplayStyle: z.enum(["plain", "tags", "categorized", "proficiency"]),
  }),
});

const coreSectionKeySet = new Set<string>(CORE_SECTION_KEYS);

export const sectionKeySchema = z
  .string()
  .refine(
    (val): val is (typeof CORE_SECTION_KEYS)[number] | `custom:${string}` =>
      coreSectionKeySet.has(val) || (val.startsWith("custom:") && val.length > 7),
    "Invalid section key."
  );

export const cvDocumentSchema = z.object({
  id: z.string().min(1).max(100),
  schemaVersion: z.number().int().min(1).max(CV_SCHEMA_VERSION),
  personalInfo: personalInfoSchema,
  summary: z.string().max(4000),
  experience: z.array(experienceEntrySchema).max(40),
  education: z.array(educationEntrySchema).max(20),
  skills: z.array(skillGroupSchema).max(25),
  projects: z.array(projectEntrySchema).max(30),
  certifications: z.array(certificationEntrySchema).max(30),
  languages: z.array(languageEntrySchema).max(20),
  awards: z.array(awardEntrySchema).max(30),
  publications: z.array(publicationEntrySchema).max(40),
  research: z.array(activityEntrySchema).max(30),
  volunteer: z.array(activityEntrySchema).max(30),
  leadership: z.array(activityEntrySchema).max(30),
  training: z.array(activityEntrySchema).max(30),
  conferences: z.array(activityEntrySchema).max(30),
  memberships: z.array(activityEntrySchema).max(30),
  interests: z.array(z.string().trim().max(80)).max(30),
  references: z.array(referenceEntrySchema).max(15),
  customSections: z.array(customSectionSchema).max(10),
  sectionOrder: z.array(sectionKeySchema).min(1).max(40),
  hiddenSections: z.array(sectionKeySchema).max(40),
  templateId: z.enum(TEMPLATE_IDS),
  customization: cvCustomizationSchema,
});

export const cvBackupEnvelopeSchema = z.object({
  app: z.enum(["tnv-resume", "cvora"]),
  schemaVersion: z.number().int().min(1),
  exportedAt: z.string().min(1),
  document: cvDocumentSchema,
});