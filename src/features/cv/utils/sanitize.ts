import { createStableId } from "@/features/cv/utils/id";

const ALLOWED_PROTOCOLS = new Set(["https:", "http:", "mailto:"]);

/**
 * Validates and normalizes a user-entered URL.
 * Rejects dangerous protocols such as javascript:, data:, or vbscript:.
 * Automatically prepends https:// for bare domain inputs like "github.com/user".
 */
export function sanitizeUrl(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (trimmed.length === 0) return null;

  // Reject whitespace/control characters inside URLs
  if (/[\u0000-\u001f\u007f\s]/.test(trimmed)) return null;

  const hasExplicitScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed);
  const candidate = hasExplicitScheme ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    if (parsed.protocol !== "mailto:" && !parsed.hostname.includes(".")) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isSafeOptionalUrl(rawInput: string): boolean {
  if (rawInput.trim().length === 0) return true;
  return sanitizeUrl(rawInput) !== null;
}

/**
 * Produces a clean human-readable display label from a safe URL
 * (e.g., "https://www.github.com/user/" -> "github.com/user").
 */
export function formatDisplayUrl(rawInput: string): string {
  const safe = sanitizeUrl(rawInput);
  if (!safe) return rawInput.trim();
  return safe
    .replace(/^mailto:/i, "")
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/+$/, "");
}

/**
 * Sanitizes a user's full name into an OS-safe download filename.
 * Example: "Nadia Rahman" + "pdf" -> "Nadia_Rahman_CV.pdf"
 */
export function sanitizeFilename(
  fullName: string,
  extension: "pdf" | "docx" | "json",
  suffix = "CV"
): string {
  const cleaned = fullName
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, " ")
    .replace(/[^a-zA-Z0-9\s_-]/g, "")
    .trim()
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 64);

  const base = cleaned.length > 0 ? `${cleaned}_${suffix}` : `TNV_Resume_${suffix}`;
  return `${base}.${extension}`;
}

/**
 * Ensures every item in a repeatable list has a unique non-empty ID.
 */
export function deduplicateById<T extends { id: string }>(items: readonly T[], prefix: string): T[] {
  const seen = new Set<string>();
  return items.map((item) => {
    const trimmedId = item.id.trim();
    if (trimmedId.length === 0 || seen.has(trimmedId)) {
      const nextId = createStableId(prefix);
      seen.add(nextId);
      return { ...item, id: nextId };
    }
    seen.add(trimmedId);
    return item;
  });
}