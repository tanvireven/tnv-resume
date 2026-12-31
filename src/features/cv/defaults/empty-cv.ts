import { DEFAULT_HIDDEN_SECTIONS, DEFAULT_SECTION_ORDER } from "@/config/palettes";
import { getTemplateDefaultCustomization } from "@/features/cv/defaults/customization";
import {
  CV_SCHEMA_VERSION,
  type ActivityEntry,
  type AwardEntry,
  type CertificationEntry,
  type CustomLink,
  type CustomSection,
  type CustomSectionItem,
  type CVDocument,
  type EducationEntry,
  type ExperienceEntry,
  type LanguageEntry,
  type MonthYearDate,
  type ProjectEntry,
  type PublicationEntry,
  type ReferenceEntry,
  type SkillGroup,
  type SkillItem,
  type TemplateId,
} from "@/features/cv/types/cv";
import { createStableId } from "@/features/cv/utils/id";

export function createEmptyDate(): MonthYearDate {
  return { year: null, month: null };
}

export function createEmptyCustomLink(): CustomLink {
  return { id: createStableId("link"), label: "", url: "" };
}

export function createEmptyExperienceEntry(): ExperienceEntry {
  return {
    id: createStableId("exp"),
    jobTitle: "",
    company: "",
    employmentType: "",
    location: "",
    startDate: createEmptyDate(),
    endDate: createEmptyDate(),
    isCurrent: false,
    description: "",
    highlights: [""],
  };
}

export function createEmptyEducationEntry(): EducationEntry {
  return {
    id: createStableId("edu"),
    institution: "",
    degree: "",
    fieldOfStudy: "",
    location: "",
    startDate: createEmptyDate(),
    graduationDate: createEmptyDate(),
    isCurrent: false,
    grade: "",
    coursework: "",
    description: "",
  };
}

export function createEmptySkillItem(name = ""): SkillItem {
  return {
    id: createStableId("skill"),
    name,
  };
}

export function createEmptySkillGroup(category = "Technical Skills"): SkillGroup {
  return {
    id: createStableId("skillgrp"),
    category,
    items: [],
  };
}

export function createEmptyProjectEntry(): ProjectEntry {
  return {
    id: createStableId("proj"),
    name: "",
    role: "",
    technologies: [],
    startDate: createEmptyDate(),
    endDate: createEmptyDate(),
    isCurrent: false,
    projectUrl: "",
    githubUrl: "",
    description: "",
    highlights: [""],
  };
}

export function createEmptyCertificationEntry(): CertificationEntry {
  return {
    id: createStableId("cert"),
    name: "",
    issuer: "",
    issueDate: createEmptyDate(),
    expirationDate: createEmptyDate(),
    credentialId: "",
    credentialUrl: "",
  };
}

export function createEmptyLanguageEntry(): LanguageEntry {
  return {
    id: createStableId("lang"),
    language: "",
    proficiency: "Professional Working",
  };
}

export function createEmptyAwardEntry(): AwardEntry {
  return {
    id: createStableId("award"),
    title: "",
    issuer: "",
    date: createEmptyDate(),
    description: "",
  };
}

export function createEmptyPublicationEntry(): PublicationEntry {
  return {
    id: createStableId("pub"),
    title: "",
    publisher: "",
    authors: "",
    date: createEmptyDate(),
    url: "",
    summary: "",
  };
}

export function createEmptyActivityEntry(): ActivityEntry {
  return {
    id: createStableId("act"),
    title: "",
    organization: "",
    location: "",
    startDate: createEmptyDate(),
    endDate: createEmptyDate(),
    isCurrent: false,
    description: "",
    highlights: [],
  };
}

export function createEmptyReferenceEntry(): ReferenceEntry {
  return {
    id: createStableId("ref"),
    name: "",
    role: "",
    organization: "",
    email: "",
    phone: "",
    relationship: "",
  };
}

export function createEmptyCustomSectionItem(): CustomSectionItem {
  return {
    id: createStableId("citem"),
    title: "",
    subtitle: "",
    dateRange: "",
    description: "",
    highlights: [],
  };
}

export function createEmptyCustomSection(title = "Custom Section"): CustomSection {
  return {
    id: createStableId("csec"),
    title,
    items: [createEmptyCustomSectionItem()],
  };
}

export function createEmptyCVDocument(templateId: TemplateId = "modern"): CVDocument {
  return {
    id: createStableId("cv"),
    schemaVersion: CV_SCHEMA_VERSION,
    personalInfo: {
      fullName: "",
      headline: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      country: "",
      postalCode: "",
      website: "",
      linkedin: "",
      github: "",
      portfolio: "",
      customLinks: [],
      photo: null,
      showOptionalPersonalFields: false,
      nationality: "",
      dateOfBirth: "",
    },
    summary: "",
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
    awards: [],
    publications: [],
    research: [],
    volunteer: [],
    leadership: [],
    training: [],
    conferences: [],
    memberships: [],
    interests: [],
    references: [],
    customSections: [],
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    hiddenSections: [...DEFAULT_HIDDEN_SECTIONS],
    templateId,
    customization: getTemplateDefaultCustomization(templateId),
  };
}