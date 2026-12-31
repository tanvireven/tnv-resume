export const CV_SCHEMA_VERSION = 1 as const;

export const TEMPLATE_IDS = [
  "classic",
  "modern",
  "minimal",
  "executive",
  "tech",
  "creative",
  "academic",
  "graduate",
  "professional",
  "compact",
] as const;

export type TemplateId = (typeof TEMPLATE_IDS)[number];

export type TemplateCategory =
  | "traditional"
  | "modern"
  | "minimal"
  | "executive"
  | "technical"
  | "creative"
  | "academic"
  | "entry-level";

export const CORE_SECTION_KEYS = [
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

export type CoreSectionKey = (typeof CORE_SECTION_KEYS)[number];
export type CustomSectionKey = `custom:${string}`;
export type SectionKey = CoreSectionKey | CustomSectionKey;
export type EditorSectionId = "personal" | SectionKey;

export interface MonthYearDate {
  year: number | null;
  month: number | null; // 1–12, nullable for year-only dates
}

export interface CustomLink {
  id: string;
  label: string;
  url: string;
}

export interface ProfilePhoto {
  dataUrl: string;
  shape: "circle" | "rounded" | "square";
  alt: string;
}

export interface PersonalInfo {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  postalCode: string;
  website: string;
  linkedin: string;
  github: string;
  portfolio: string;
  customLinks: CustomLink[];
  photo: ProfilePhoto | null;
  showOptionalPersonalFields: boolean;
  nationality: string;
  dateOfBirth: string;
}

export interface ExperienceEntry {
  id: string;
  jobTitle: string;
  company: string;
  employmentType: string;
  location: string;
  startDate: MonthYearDate;
  endDate: MonthYearDate;
  isCurrent: boolean;
  description: string;
  highlights: string[];
}

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  location: string;
  startDate: MonthYearDate;
  graduationDate: MonthYearDate;
  isCurrent: boolean;
  grade: string;
  coursework: string;
  description: string;
}

export type SkillProficiency = "beginner" | "intermediate" | "advanced" | "expert";

export interface SkillItem {
  id: string;
  name: string;
  level?: SkillProficiency;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: SkillItem[];
}

export interface ProjectEntry {
  id: string;
  name: string;
  role: string;
  technologies: string[];
  startDate: MonthYearDate;
  endDate: MonthYearDate;
  isCurrent: boolean;
  projectUrl: string;
  githubUrl: string;
  description: string;
  highlights: string[];
}

export interface CertificationEntry {
  id: string;
  name: string;
  issuer: string;
  issueDate: MonthYearDate;
  expirationDate: MonthYearDate;
  credentialId: string;
  credentialUrl: string;
}

export const LANGUAGE_PROFICIENCY_LEVELS = [
  "Native / Bilingual",
  "Full Professional",
  "Professional Working",
  "Limited Working",
  "Elementary",
] as const;

export type LanguageProficiency = (typeof LANGUAGE_PROFICIENCY_LEVELS)[number];

export interface LanguageEntry {
  id: string;
  language: string;
  proficiency: LanguageProficiency;
}

export interface AwardEntry {
  id: string;
  title: string;
  issuer: string;
  date: MonthYearDate;
  description: string;
}

export interface PublicationEntry {
  id: string;
  title: string;
  publisher: string;
  authors: string;
  date: MonthYearDate;
  url: string;
  summary: string;
}

export interface ActivityEntry {
  id: string;
  title: string;
  organization: string;
  location: string;
  startDate: MonthYearDate;
  endDate: MonthYearDate;
  isCurrent: boolean;
  description: string;
  highlights: string[];
}

export interface ReferenceEntry {
  id: string;
  name: string;
  role: string;
  organization: string;
  email: string;
  phone: string;
  relationship: string;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle: string;
  dateRange: string;
  description: string;
  highlights: string[];
}

export interface CustomSection {
  id: string;
  title: string;
  items: CustomSectionItem[];
}

export const FONT_FAMILY_IDS = [
  "inter",
  "source-sans-3",
  "lora",
  "libre-baskerville",
  "plus-jakarta-sans",
  "jetbrains-mono",
] as const;

export type FontFamilyId = (typeof FONT_FAMILY_IDS)[number];

export type PageSize = "a4" | "letter";
export type DensityScale = "compact" | "normal" | "spacious";
export type FontSizeScale = "sm" | "md" | "lg";
export type HeadingWeight = "semibold" | "bold";
export type LineHeightPreset = "tight" | "normal" | "relaxed";
export type LetterSpacingPreset = "tight" | "normal" | "wide";
export type SidebarRatio = 28 | 32 | 36;
export type HeaderAlignment = "left" | "center";
export type BulletStyle = "disc" | "dash" | "square";
export type SkillDisplayStyle = "plain" | "tags" | "categorized" | "proficiency";

export type DocumentThemePreset =
  | "template-default"
  | "classic-light"
  | "professional-neutral"
  | "modern-accent"
  | "monochrome";

export interface CVColors {
  primary: string;
  heading: string;
  body: string;
  muted: string;
  background: string;
  sidebar: string;
}

export interface CVTypography {
  headingFont: FontFamilyId;
  bodyFont: FontFamilyId;
  fontSizeScale: FontSizeScale;
  headingWeight: HeadingWeight;
  lineHeight: LineHeightPreset;
  letterSpacing: LetterSpacingPreset;
}

export interface CVLayoutSettings {
  pageSize: PageSize;
  marginPreset: DensityScale;
  sectionSpacing: DensityScale;
  sidebarRatio: SidebarRatio;
  headerAlignment: HeaderAlignment;
  showDividers: boolean;
  showIcons: boolean;
  showPhoto: boolean;
  bulletStyle: BulletStyle;
  skillDisplayStyle: SkillDisplayStyle;
}

export interface CVCustomization {
  documentTheme: DocumentThemePreset;
  colors: CVColors;
  typography: CVTypography;
  layout: CVLayoutSettings;
}

export type ActivitySectionKey =
  | "research"
  | "volunteer"
  | "leadership"
  | "training"
  | "conferences"
  | "memberships";

export interface CVDocument {
  id: string;
  schemaVersion: number;
  personalInfo: PersonalInfo;
  summary: string;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: SkillGroup[];
  projects: ProjectEntry[];
  certifications: CertificationEntry[];
  languages: LanguageEntry[];
  awards: AwardEntry[];
  publications: PublicationEntry[];
  research: ActivityEntry[];
  volunteer: ActivityEntry[];
  leadership: ActivityEntry[];
  training: ActivityEntry[];
  conferences: ActivityEntry[];
  memberships: ActivityEntry[];
  interests: string[];
  references: ReferenceEntry[];
  customSections: CustomSection[];
  sectionOrder: SectionKey[];
  hiddenSections: SectionKey[];
  templateId: TemplateId;
  customization: CVCustomization;
}

export interface CVBackupEnvelope {
  app: "tnv-resume";
  schemaVersion: number;
  exportedAt: string;
  document: CVDocument;
}

export interface TemplateFeatures {
  supportsPhoto: boolean;
  supportsSidebarColor: boolean;
  supportsHeaderAlignment: boolean;
  supportsColumnRatio: boolean;
  atsConscious: boolean;
  docxMode: "native-single" | "native-two-column-fallback";
}

export interface CVTemplateDefinition {
  id: TemplateId;
  name: string;
  description: string;
  recommendedFor: string;
  category: TemplateCategory;
  layout: "single-column" | "two-column";
  sidebarSections?: SectionKey[];
  defaultCustomization: CVCustomization;
  supportedFeatures: TemplateFeatures;
}

// ============================================================================
// Single-Source-of-Truth Normalized ViewModel (Shared by HTML, PDF, and DOCX)
// ============================================================================

export interface NormalizedLink {
  id: string;
  label: string;
  displayText: string;
  href: string;
  kind: "website" | "linkedin" | "github" | "portfolio" | "custom";
}

export interface NormalizedPersonalInfo {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  locationLine: string;
  addressLine: string;
  links: NormalizedLink[];
  photo: ProfilePhoto | null;
  optionalDetails: Array<{ label: string; value: string }>;
}

export interface NormalizedExperience {
  id: string;
  jobTitle: string;
  company: string;
  employmentType: string;
  location: string;
  dateRange: string;
  description: string;
  highlights: string[];
}

export interface NormalizedEducation {
  id: string;
  institution: string;
  degreeLine: string;
  degree: string;
  fieldOfStudy: string;
  location: string;
  dateRange: string;
  grade: string;
  coursework: string;
  description: string;
}

export interface NormalizedProject {
  id: string;
  name: string;
  role: string;
  technologies: string[];
  dateRange: string;
  projectUrl: { href: string; displayText: string } | null;
  githubUrl: { href: string; displayText: string } | null;
  description: string;
  highlights: string[];
}

export interface NormalizedCertification {
  id: string;
  name: string;
  issuer: string;
  dateRange: string;
  credentialId: string;
  credentialUrl: { href: string; displayText: string } | null;
}

export interface NormalizedAward {
  id: string;
  title: string;
  issuer: string;
  dateLabel: string;
  description: string;
}

export interface NormalizedPublication {
  id: string;
  title: string;
  publisher: string;
  authors: string;
  dateLabel: string;
  url: { href: string; displayText: string } | null;
  summary: string;
}

export interface NormalizedActivity {
  id: string;
  title: string;
  organization: string;
  location: string;
  dateRange: string;
  description: string;
  highlights: string[];
}

export type NormalizedSection =
  | { key: "summary"; title: string; kind: "summary"; content: string }
  | { key: "experience"; title: string; kind: "experience"; items: NormalizedExperience[] }
  | { key: "education"; title: string; kind: "education"; items: NormalizedEducation[] }
  | { key: "skills"; title: string; kind: "skills"; groups: SkillGroup[] }
  | { key: "projects"; title: string; kind: "projects"; items: NormalizedProject[] }
  | {
      key: "certifications";
      title: string;
      kind: "certifications";
      items: NormalizedCertification[];
    }
  | { key: "languages"; title: string; kind: "languages"; items: LanguageEntry[] }
  | { key: "awards"; title: string; kind: "awards"; items: NormalizedAward[] }
  | { key: "publications"; title: string; kind: "publications"; items: NormalizedPublication[] }
  | { key: ActivitySectionKey; title: string; kind: "activity"; items: NormalizedActivity[] }
  | { key: "interests"; title: string; kind: "interests"; items: string[] }
  | { key: "references"; title: string; kind: "references"; items: ReferenceEntry[] }
  | { key: CustomSectionKey; title: string; kind: "custom"; items: CustomSectionItem[] };

export interface NormalizedCVViewModel {
  id: string;
  templateId: TemplateId;
  personalInfo: NormalizedPersonalInfo;
  sections: NormalizedSection[];
  customization: CVCustomization;
  hasAnyContent: boolean;
}