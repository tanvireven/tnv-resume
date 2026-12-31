import { FONT_MAP } from "@/config/palettes";
import type { CVCustomization } from "@/features/cv/types/cv";

export interface ResolvedDocxTokens {
  pageWidthTwip: number;
  pageHeightTwip: number;
  marginTwip: number;
  contentWidthTwip: number;
  headingFont: string;
  bodyFont: string;
  // Word sizes are measured in half-points (20 = 10pt)
  nameSizeHp: number;
  headlineSizeHp: number;
  sectionTitleSizeHp: number;
  itemTitleSizeHp: number;
  bodySizeHp: number;
  metaSizeHp: number;
  lineSpacingTwip: number;
  sectionSpaceBeforeTwip: number;
  itemSpaceBeforeTwip: number;
  colors: {
    primary: string;
    heading: string;
    body: string;
    muted: string;
    sidebar: string;
  };
  bulletPrefix: string;
}

/**
 * Strips '#' and normalizes 3- or 6-digit HEX strings to uppercase 6-char Word RGB codes.
 */
export function toDocxHex(rawHex: string, fallback = "111827"): string {
  const clean = rawHex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return `${clean.charAt(0).repeat(2)}${clean.charAt(1).repeat(2)}${clean.charAt(2).repeat(2)}`.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return clean.toUpperCase();
  }
  return fallback;
}

/**
 * Resolves CVCustomization into native Word TWIP & half-point typography tokens.
 * Maintains a readable 9.5pt (19 half-point) minimum body font floor.
 */
export function resolveDocxTokens(customization: CVCustomization): ResolvedDocxTokens {
  const { colors, typography, layout } = customization;

  const isA4 = layout.pageSize === "a4";
  const pageWidthTwip = isA4 ? 11906 : 12240; // 210mm vs 8.5in
  const pageHeightTwip = isA4 ? 16838 : 15840; // 297mm vs 11in

  const marginMap = {
    compact: 720, // 0.50 in
    normal: 1008, // 0.70 in
    spacious: 1296, // 0.90 in
  } as const;
  const marginTwip = marginMap[layout.marginPreset];

  const scaleMap = {
    sm: { name: 36, headline: 21, section: 19, item: 20, body: 19, meta: 18 },
    md: { name: 42, headline: 22, section: 20, item: 21, body: 20, meta: 18 },
    lg: { name: 46, headline: 24, section: 22, item: 22, body: 21, meta: 19 },
  } as const;
  const scale = scaleMap[typography.fontSizeScale];

  const lineSpacingMap = {
    tight: 264, // 1.1x Word auto baseline
    normal: 288, // 1.2x
    relaxed: 324, // 1.35x
  } as const;

  const sectionGapMap = {
    compact: 180,
    normal: 240,
    spacious: 320,
  } as const;

  const itemGapMap = {
    compact: 100,
    normal: 140,
    spacious: 180,
  } as const;

  const bulletMap = {
    disc: "•  ",
    dash: "–  ",
    square: "▪  ",
  } as const;

  return {
    pageWidthTwip,
    pageHeightTwip,
    marginTwip,
    contentWidthTwip: pageWidthTwip - marginTwip * 2,
    headingFont: FONT_MAP[typography.headingFont].docxFontName,
    bodyFont: FONT_MAP[typography.bodyFont].docxFontName,
    nameSizeHp: scale.name,
    headlineSizeHp: scale.headline,
    sectionTitleSizeHp: scale.section,
    itemTitleSizeHp: scale.item,
    bodySizeHp: scale.body,
    metaSizeHp: scale.meta,
    lineSpacingTwip: lineSpacingMap[typography.lineHeight],
    sectionSpaceBeforeTwip: sectionGapMap[layout.sectionSpacing],
    itemSpaceBeforeTwip: itemGapMap[layout.sectionSpacing],
    colors: {
      primary: toDocxHex(colors.primary, "4F46E5"),
      heading: toDocxHex(colors.heading, "111827"),
      body: toDocxHex(colors.body, "1F2937"),
      muted: toDocxHex(colors.muted, "4B5563"),
      sidebar: toDocxHex(colors.sidebar, "F5F3FF"),
    },
    bulletPrefix: bulletMap[layout.bulletStyle],
  };
}

export interface DecodedDocxImage {
  data: Uint8Array;
  type: "jpg" | "png";
}

/**
 * Decodes a local profile photo Data URL (JPEG or PNG) into raw bytes for Word ImageRun embedding.
 * Works identically in browser (atob) and Node.js (Buffer).
 */
export function decodePhotoDataUrlForDocx(dataUrl: string | null | undefined): DecodedDocxImage | null {
  if (!dataUrl) return null;

  const match = /^data:image\/(jpeg|jpg|png);base64,([A-Za-z0-9+/=]+)$/i.exec(dataUrl.trim());
  if (!match) return null;

  const format = match[1]?.toLowerCase() === "png" ? "png" : "jpg";
  const base64 = match[2];
  if (!base64) return null;

  try {
    if (typeof globalThis.atob === "function") {
      const binary = globalThis.atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      return { data: bytes, type: format };
    }

    if (typeof Buffer !== "undefined") {
      return { data: new Uint8Array(Buffer.from(base64, "base64")), type: format };
    }

    return null;
  } catch {
    return null;
  }
}