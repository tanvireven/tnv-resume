import { Font } from "@react-pdf/renderer";
import { FONT_MAP } from "@/config/palettes";
import type { FontFamilyId } from "@/features/cv/types/cv";

export interface PdfFontRegistrationSpec {
  id: FontFamilyId;
  family: string;
  slug: string;
  builtinFallback: "Helvetica" | "Times-Roman" | "Courier";
}

export const PDF_FONT_SPECS: readonly PdfFontRegistrationSpec[] = [
  { id: "inter", family: "Inter", slug: "inter", builtinFallback: "Helvetica" },
  {
    id: "source-sans-3",
    family: "SourceSans3",
    slug: "source-sans-3",
    builtinFallback: "Helvetica",
  },
  {
    id: "plus-jakarta-sans",
    family: "PlusJakartaSans",
    slug: "plus-jakarta-sans",
    builtinFallback: "Helvetica",
  },
  { id: "lora", family: "Lora", slug: "lora", builtinFallback: "Times-Roman" },
  {
    id: "libre-baskerville",
    family: "LibreBaskerville",
    slug: "libre-baskerville",
    builtinFallback: "Times-Roman",
  },
  {
    id: "jetbrains-mono",
    family: "JetBrainsMono",
    slug: "jetbrains-mono",
    builtinFallback: "Courier",
  },
] as const;

let registrationPromise: Promise<void> | null = null;
const registeredFamilies = new Set<string>();

export function markPdfFontFamilyRegistered(family: string): void {
  registeredFamilies.add(family);
}

function resolveBrowserFontSrc(filename: string): string {
  const origin =
    typeof window !== "undefined" && window.location?.origin ? window.location.origin : "";
  return `${origin}/fonts/pdf/${filename}`;
}

async function browserAssetExists(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { method: "HEAD" });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Registers available self-hosted PDF font faces in the browser.
 * Falls back cleanly to standard PDF fonts if any local .woff asset is absent.
 */
export async function ensurePdfFontsRegistered(): Promise<void> {
  if (registrationPromise) {
    return registrationPromise;
  }

  registrationPromise = (async () => {
    Font.registerHyphenationCallback((word) => [word]);

    if (typeof window === "undefined") {
      return;
    }

    await Promise.all(
      PDF_FONT_SPECS.map(async (spec) => {
        const regularSrc = resolveBrowserFontSrc(`${spec.slug}-400.woff`);
        const boldSrc = resolveBrowserFontSrc(`${spec.slug}-700.woff`);
        const italicSrc = resolveBrowserFontSrc(`${spec.slug}-400-italic.woff`);

        const hasRegular = await browserAssetExists(regularSrc);
        if (!hasRegular) {
          return;
        }

        const [hasBold, hasItalic] = await Promise.all([
          browserAssetExists(boldSrc),
          browserAssetExists(italicSrc),
        ]);

        const safeBold = hasBold ? boldSrc : regularSrc;
        const safeItalic = hasItalic ? italicSrc : regularSrc;

        Font.register({
          family: spec.family,
          fonts: [
            { src: regularSrc, fontWeight: 400, fontStyle: "normal" },
            { src: regularSrc, fontWeight: 500, fontStyle: "normal" },
            { src: safeBold, fontWeight: 600, fontStyle: "normal" },
            { src: safeBold, fontWeight: 700, fontStyle: "normal" },
            { src: safeItalic, fontWeight: 400, fontStyle: "italic" },
            { src: safeBold, fontWeight: 700, fontStyle: "italic" },
          ],
        });
        registeredFamilies.add(spec.family);
      })
    );
  })();

  return registrationPromise;
}

export function resolvePdfFontFamily(fontId: FontFamilyId): string {
  const family = FONT_MAP[fontId].pdfFamily;
  if (registeredFamilies.has(family)) {
    return family;
  }
  const spec = PDF_FONT_SPECS.find((item) => item.id === fontId);
  return spec?.builtinFallback ?? "Helvetica";
}