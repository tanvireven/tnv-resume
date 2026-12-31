import { DEFAULT_HIDDEN_SECTIONS, DEFAULT_SECTION_ORDER } from "@/config/palettes";
import { getTemplateDefaultCustomization } from "@/features/cv/defaults/customization";
import {
  cvBackupEnvelopeSchema,
  cvDocumentSchema,
} from "@/features/cv/schemas/cv.schema";
import {
  CV_SCHEMA_VERSION,
  TEMPLATE_IDS,
  type CVDocument,
  type SectionKey,
  type TemplateId,
} from "@/features/cv/types/cv";
import { deduplicateById } from "@/features/cv/utils/sanitize";

export type BackupMigrationResult =
  | { ok: true; document: CVDocument; migrated: boolean }
  | { ok: false; error: string };

const templateIdSet = new Set<string>(TEMPLATE_IDS);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Ensures all repeatable arrays inside a CVDocument have unique stable IDs
 * and every core/custom section appears at most once in sectionOrder.
 */
export function normalizeDocumentIntegrity(doc: CVDocument): CVDocument {
  const customSections = deduplicateById(doc.customSections, "csec").map((section) => ({
    ...section,
    items: deduplicateById(section.items, "citem"),
  }));

  const validCustomKeys = new Set<string>(customSections.map((s) => `custom:${s.id}`));

  const seenOrder = new Set<SectionKey>();
  const cleanedOrder: SectionKey[] = [];

  for (const key of doc.sectionOrder) {
    if (seenOrder.has(key)) continue;
    if (key.startsWith("custom:") && !validCustomKeys.has(key)) continue;
    seenOrder.add(key);
    cleanedOrder.push(key);
  }

  for (const coreKey of DEFAULT_SECTION_ORDER) {
    if (!seenOrder.has(coreKey)) {
      seenOrder.add(coreKey);
      cleanedOrder.push(coreKey);
    }
  }

  for (const section of customSections) {
    const customKey: SectionKey = `custom:${section.id}`;
    if (!seenOrder.has(customKey)) {
      seenOrder.add(customKey);
      cleanedOrder.push(customKey);
    }
  }

  const cleanedHidden = Array.from(new Set(doc.hiddenSections)).filter(
    (key) => !key.startsWith("custom:") || validCustomKeys.has(key)
  );

  return {
    ...doc,
    schemaVersion: CV_SCHEMA_VERSION,
    personalInfo: {
      ...doc.personalInfo,
      customLinks: deduplicateById(doc.personalInfo.customLinks, "link"),
    },
    experience: deduplicateById(doc.experience, "exp"),
    education: deduplicateById(doc.education, "edu"),
    skills: deduplicateById(doc.skills, "skillgrp").map((group) => ({
      ...group,
      items: deduplicateById(group.items, "skill"),
    })),
    projects: deduplicateById(doc.projects, "proj"),
    certifications: deduplicateById(doc.certifications, "cert"),
    languages: deduplicateById(doc.languages, "lang"),
    awards: deduplicateById(doc.awards, "award"),
    publications: deduplicateById(doc.publications, "pub"),
    research: deduplicateById(doc.research, "res"),
    volunteer: deduplicateById(doc.volunteer, "vol"),
    leadership: deduplicateById(doc.leadership, "lead"),
    training: deduplicateById(doc.training, "trn"),
    conferences: deduplicateById(doc.conferences, "conf"),
    memberships: deduplicateById(doc.memberships, "mem"),
    references: deduplicateById(doc.references, "ref"),
    customSections,
    sectionOrder: cleanedOrder,
    hiddenSections: cleanedHidden,
  };
}

/**
 * Forward migration scaffold for future schema versions.
 * Currently v1 is canonical; future v2+ upgrades chain cleanly here.
 */
function migrateRawDocument(raw: Record<string, unknown>, fromVersion: number): Record<string, unknown> {
  const next: Record<string, unknown> = { ...raw };

  // Safeguard missing customization or sectionOrder on hand-edited JSON files
  const rawTemplate = typeof next.templateId === "string" && templateIdSet.has(next.templateId)
    ? (next.templateId as TemplateId)
    : "modern";
  next.templateId = rawTemplate;

  if (!isRecord(next.customization)) {
    next.customization = getTemplateDefaultCustomization(rawTemplate);
  }
  if (!Array.isArray(next.sectionOrder) || next.sectionOrder.length === 0) {
    next.sectionOrder = [...DEFAULT_SECTION_ORDER];
  }
  if (!Array.isArray(next.hiddenSections)) {
    next.hiddenSections = [...DEFAULT_HIDDEN_SECTIONS];
  }

  if (fromVersion < CV_SCHEMA_VERSION) {
    next.schemaVersion = CV_SCHEMA_VERSION;
  }

  return next;
}

export function migrateAndValidateBackup(payload: unknown): BackupMigrationResult {
  if (!isRecord(payload)) {
    return { ok: false, error: "Backup file must contain a valid JSON object." };
  }

  const rawVersion =
    typeof payload.schemaVersion === "number"
      ? payload.schemaVersion
      : isRecord(payload.document) && typeof payload.document.schemaVersion === "number"
        ? payload.document.schemaVersion
        : null;

  if (rawVersion === null || !Number.isInteger(rawVersion) || rawVersion < 1) {
    return { ok: false, error: "Backup file is missing a valid schemaVersion." };
  }

  if (rawVersion > CV_SCHEMA_VERSION) {
    return {
      ok: false,
      error: `Unsupported backup version (v${rawVersion}). This version of TNV Resume supports up to v${CV_SCHEMA_VERSION}.`,
    };
  }

  const migrated = rawVersion < CV_SCHEMA_VERSION;

  // Support both wrapped CVBackupEnvelope and raw CVDocument exports
  if ("document" in payload && isRecord(payload.document)) {
    const candidateEnvelope = {
      ...payload,
      schemaVersion: CV_SCHEMA_VERSION,
      document: migrateRawDocument(payload.document, rawVersion),
    };

    const parsedEnvelope = cvBackupEnvelopeSchema.safeParse(candidateEnvelope);
    if (!parsedEnvelope.success) {
      const firstIssue = parsedEnvelope.error.issues[0];
      const location = firstIssue?.path.join(".") || "document";
      return {
        ok: false,
        error: `Backup validation failed at "${location}": ${firstIssue?.message ?? "Invalid structure."}`,
      };
    }

    return {
      ok: true,
      document: normalizeDocumentIntegrity(parsedEnvelope.data.document),
      migrated,
    };
  }

  const candidateDoc = migrateRawDocument(payload, rawVersion);
  const parsedDoc = cvDocumentSchema.safeParse(candidateDoc);
  if (!parsedDoc.success) {
    const firstIssue = parsedDoc.error.issues[0];
    const location = firstIssue?.path.join(".") || "document";
    return {
      ok: false,
      error: `Invalid CV data at "${location}": ${firstIssue?.message ?? "Malformed backup file."}`,
    };
  }

  return {
    ok: true,
    document: normalizeDocumentIntegrity(parsedDoc.data),
    migrated,
  };
}