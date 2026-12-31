interface RGB {
  r: number;
  g: number;
  b: number;
}

export function parseHexColor(hex: string): RGB | null {
  const clean = hex.trim().replace(/^#/, "");
  if (clean.length === 3 && /^[0-9a-fA-F]{3}$/.test(clean)) {
    const r = parseInt(clean.charAt(0).repeat(2), 16);
    const g = parseInt(clean.charAt(1).repeat(2), 16);
    const b = parseInt(clean.charAt(2).repeat(2), 16);
    return { r, g, b };
  }
  if (clean.length === 6 && /^[0-9a-fA-F]{6}$/.test(clean)) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return { r, g, b };
  }
  return null;
}

function channelToLinear(value: number): number {
  const normalized = value / 255;
  return normalized <= 0.03928
    ? normalized / 12.92
    : Math.pow((normalized + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number | null {
  const rgb = parseHexColor(hex);
  if (!rgb) return null;
  const r = channelToLinear(rgb.r);
  const g = channelToLinear(rgb.g);
  const b = channelToLinear(rgb.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Computes WCAG 2.x contrast ratio between two HEX colors (1.0 to 21.0).
 */
export function getContrastRatio(foregroundHex: string, backgroundHex: string): number | null {
  const lumA = getRelativeLuminance(foregroundHex);
  const lumB = getRelativeLuminance(backgroundHex);
  if (lumA === null || lumB === null) return null;
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function meetsWCAGAA(
  foregroundHex: string,
  backgroundHex: string,
  largeText = false
): boolean {
  const ratio = getContrastRatio(foregroundHex, backgroundHex);
  if (ratio === null) return false;
  return ratio >= (largeText ? 3.0 : 4.5);
}

export function ensureReadableTextColor(
  candidateHex: string,
  backgroundHex: string,
  fallbackDark = "#111827",
  fallbackLight = "#FFFFFF"
): string {
  if (meetsWCAGAA(candidateHex, backgroundHex)) {
    return candidateHex;
  }
  const darkRatio = getContrastRatio(fallbackDark, backgroundHex) ?? 0;
  const lightRatio = getContrastRatio(fallbackLight, backgroundHex) ?? 0;
  return darkRatio >= lightRatio ? fallbackDark : fallbackLight;
}