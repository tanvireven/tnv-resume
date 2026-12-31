import type { CVCustomization } from "@/features/cv/types/cv";
import { resolvePdfFontFamily } from "@/lib/pdf/fonts";

export interface ResolvedPdfTokens {
  pageSize: "A4" | "LETTER";
  headingFont: string;
  bodyFont: string;
  monoFont: string;
  nameSizePt: number;
  headlineSizePt: number;
  sectionTitleSizePt: number;
  itemTitleSizePt: number;
  bodySizePt: number;
  metaSizePt: number;
  headingWeight: 600 | 700;
  lineHeight: number;
  letterSpacingPt: number;
  pagePaddingPt: number;
  sectionGapPt: number;
  itemGapPt: number;
  bulletGlyph: string;
}

/**
 * Resolves CVCustomization into deterministic print-point metrics for @react-pdf/renderer.
 * Calibrated at exact 0.75x (72/96 DPI) parity with resolveHtmlTokens while preserving a 9.5pt body floor.
 */
export function resolvePdfTokens(customization: CVCustomization): ResolvedPdfTokens {
  const { typography, layout } = customization;

  const scaleMap = {
    sm: { name: 18, headline: 10.2, section: 8.8, item: 9.8, body: 9.5, meta: 8.8 },
    md: { name: 20.5, headline: 11, section: 9.2, item: 10.2, body: 10, meta: 9 },
    lg: { name: 22.5, headline: 11.8, section: 9.8, item: 10.9, body: 10.5, meta: 9.4 },
  } as const;

  const scale = scaleMap[typography.fontSizeScale];

  const lineHeightMap = {
    tight: 1.38,
    normal: 1.5,
    relaxed: 1.64,
  } as const;

  const letterSpacingMap = {
    tight: -0.15,
    normal: 0,
    wide: 0.25,
  } as const;

  const marginMap = {
    compact: 27,
    normal: 36,
    spacious: 45,
  } as const;

  const sectionGapMap = {
    compact: 12,
    normal: 16.5,
    spacious: 21,
  } as const;

  const itemGapMap = {
    compact: 7.5,
    normal: 10.5,
    spacious: 13.5,
  } as const;

  const bulletMap = {
    disc: "•",
    dash: "–",
    square: "▪",
  } as const;

  return {
    pageSize: layout.pageSize === "a4" ? "A4" : "LETTER",
    headingFont: resolvePdfFontFamily(typography.headingFont),
    bodyFont: resolvePdfFontFamily(typography.bodyFont),
    monoFont: resolvePdfFontFamily("jetbrains-mono"),
    nameSizePt: scale.name,
    headlineSizePt: scale.headline,
    sectionTitleSizePt: scale.section,
    itemTitleSizePt: scale.item,
    bodySizePt: scale.body,
    metaSizePt: scale.meta,
    headingWeight: typography.headingWeight === "semibold" ? 600 : 700,
    lineHeight: lineHeightMap[typography.lineHeight],
    letterSpacingPt: letterSpacingMap[typography.letterSpacing],
    pagePaddingPt: marginMap[layout.marginPreset],
    sectionGapPt: sectionGapMap[layout.sectionSpacing],
    itemGapPt: itemGapMap[layout.sectionSpacing],
    bulletGlyph: bulletMap[layout.bulletStyle],
  };
}

/**
 * Checks whether a local profile photo Data URL is a PDF-supported format (JPEG or PNG).
 */
export function isPdfSupportedPhotoUrl(dataUrl: string | null | undefined): dataUrl is string {
  if (!dataUrl) return false;
  return (
    dataUrl.startsWith("data:image/jpeg;base64,") ||
    dataUrl.startsWith("data:image/png;base64,")
  );
}