import {
  CV_SCHEMA_VERSION,
  type CVBackupEnvelope,
  type CVDocument,
} from "@/features/cv/types/cv";
import {
  migrateAndValidateBackup,
  type BackupMigrationResult,
} from "@/features/cv/utils/migrations";
import { sanitizeFilename } from "@/features/cv/utils/sanitize";

export const MAX_BACKUP_FILE_BYTES = 2 * 1024 * 1024; // 2 MB limit

export function createBackupEnvelope(document: CVDocument): CVBackupEnvelope {
  return {
    app: "tnv-resume",
    schemaVersion: CV_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    document,
  };
}

export function serializeCVBackup(document: CVDocument): string {
  return JSON.stringify(createBackupEnvelope(document), null, 2);
}

export function parseCVBackupJson(rawText: string): BackupMigrationResult {
  if (rawText.length === 0) {
    return { ok: false, error: "The selected backup file is empty." };
  }

  if (rawText.length > MAX_BACKUP_FILE_BYTES) {
    return {
      ok: false,
      error: "Backup file exceeds the 2 MB safety limit.",
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      error: "The selected file is not valid JSON. Please choose an exported TNV Resume backup.",
    };
  }

  return migrateAndValidateBackup(parsed);
}

export function downloadCVBackup(document: CVDocument): { filename: string } {
  const jsonText = serializeCVBackup(document);
  const filename = sanitizeFilename(document.personalInfo.fullName, "json", "Backup");
  const blob = new Blob([jsonText], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  try {
    const anchor = window.document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.rel = "noopener";
    window.document.body.appendChild(anchor);
    anchor.click();
    window.document.body.removeChild(anchor);
  } finally {
    URL.revokeObjectURL(url);
  }

  return { filename };
}

export async function readBackupFile(file: File): Promise<BackupMigrationResult> {
  if (file.size === 0) {
    return { ok: false, error: "The selected file is empty." };
  }

  if (file.size > MAX_BACKUP_FILE_BYTES) {
    return { ok: false, error: "Backup file exceeds the 2 MB safety limit." };
  }

  try {
    const text = await file.text();
    return parseCVBackupJson(text);
  } catch {
    return { ok: false, error: "Could not read the selected file from your device." };
  }
}