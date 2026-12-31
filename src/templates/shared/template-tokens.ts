import { FONT_MAP } from "@/config/palettes";
import type { CVCustomization } from "@/features/cv/types/cv";

export interface ResolvedHtmlTokens {
  headingFont: string;
  bodyFont: string;
  monoFont: string;
  nameSizePx: number;
  headlineSizePx: number;
  sectionTitleSizePx: number;
  itemTitleSizePx: number;
  bodySizePx: number;
  metaSizePx: number;
  headingWeight: number;
  lineHeight: number;
  letterSpacing: string;
  pagePaddingPx: number;
  sectionGapPx: number;
  itemGapPx: number;
  bulletGlyph: string;
  pageWidthPx: number;
  pageMinHeightPx: number;
}

/**
 * Resolves CVCustomization into deterministic CSS metrics.
 * Enforces a minimum readable body size floor (12.5px / ~9.5pt) so compact modes never become illegible.
 */
export function resolveHtmlTokens(customization: CVCustomization): ResolvedHtmlTokens {
  const { typography, layout } = customization;

  const fontScaleMap = {
    sm: { name: 24, headline: 13.5, section: 11.5, item: 13, body: 12.5, meta: 11.5 },
    md: { name: 27, headline: 14.5, section: 12, item: 13.5, body: 13.2, meta: 12 },
    lg: { name: 30, headline: 15.5, section: 13, item: 14.5, body: 14, meta: 12.5 },
  } as const;

  const scale = fontScaleMap[typography.fontSizeScale];

  const lineHeightMap = {
    tight: 1.38,
    normal: 1.5,
    relaxed: 1.64,
  } as const;

  const letterSpacingMap = {
    tight: "-0.015em",
    normal: "0em",
    wide: "0.025em",
  } as const;

  const marginMap = {
    compact: 36,
    normal: 48,
    spacious: 60,
  } as const;

  const sectionGapMap = {
    compact: 16,
    normal: 22,
    spacious: 28,
  } as const;

  const itemGapMap = {
    compact: 10,
    normal: 14,
    spacious: 18,
  } as const;

  const bulletMap = {
    disc: "•",
    dash: "–",
    square: "▪",
  } as const;

  // 96 DPI equivalent dimensions for A4 (210×297mm) and US Letter (8.5×11in)
  const pageWidthPx = layout.pageSize === "a4" ? 794 : 816;
  const pageMinHeightPx = layout.pageSize === "a4" ? 1123 : 1056;

  return {
    headingFont: FONT_MAP[typography.headingFont].cssVariable,
    bodyFont: FONT_MAP[typography.bodyFont].cssVariable,
    monoFont: FONT_MAP["jetbrains-mono"].cssVariable,
    nameSizePx: scale.name,
    headlineSizePx: scale.headline,
    sectionTitleSizePx: scale.section,
    itemTitleSizePx: scale.item,
    bodySizePx: scale.body,
    metaSizePx: scale.meta,
    headingWeight: typography.headingWeight === "semibold" ? 600 : 700,
    lineHeight: lineHeightMap[typography.lineHeight],
    letterSpacing: letterSpacingMap[typography.letterSpacing],
    pagePaddingPx: marginMap[layout.marginPreset],
    sectionGapPx: sectionGapMap[layout.sectionSpacing],
    itemGapPx: itemGapMap[layout.sectionSpacing],
    bulletGlyph: bulletMap[layout.bulletStyle],
    pageWidthPx,
    pageMinHeightPx,
  };
}