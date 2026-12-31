import fs from "node:fs";
import path from "node:path";
import { Font, renderToBuffer } from "@react-pdf/renderer";
import type { CVDocument } from "@/features/cv/types/cv";
import { buildNormalizedCV } from "@/features/cv/utils/normalize-cv";
import { sanitizeFilename } from "@/features/cv/utils/sanitize";
import { markPdfFontFamilyRegistered, PDF_FONT_SPECS } from "@/lib/pdf/fonts";
import { renderPdfDocumentElement } from "@/templates/render-pdf-template";

export interface GeneratedPdfBufferResult {
  buffer: Buffer;
  filename: string;
}

let nodeFontsRegistered = false;

function ensureNodePdfFontsRegistered(): void {
  if (nodeFontsRegistered) return;
  nodeFontsRegistered = true;

  Font.registerHyphenationCallback((word) => [word]);
  const fontDir = path.join(process.cwd(), "public", "fonts", "pdf");

  for (const spec of PDF_FONT_SPECS) {
    const regularPath = path.join(fontDir, `${spec.slug}-400.woff`);
    const boldPath = path.join(fontDir, `${spec.slug}-700.woff`);
    const italicPath = path.join(fontDir, `${spec.slug}-400-italic.woff`);

    if (!fs.existsSync(regularPath)) {
      continue;
    }

    const safeBold = fs.existsSync(boldPath) ? boldPath : regularPath;
    const safeItalic = fs.existsSync(italicPath) ? italicPath : regularPath;

    Font.register({
      family: spec.family,
      fonts: [
        { src: regularPath, fontWeight: 400, fontStyle: "normal" },
        { src: regularPath, fontWeight: 500, fontStyle: "normal" },
        { src: safeBold, fontWeight: 600, fontStyle: "normal" },
        { src: safeBold, fontWeight: 700, fontStyle: "normal" },
        { src: safeItalic, fontWeight: 400, fontStyle: "italic" },
        { src: safeBold, fontWeight: 700, fontStyle: "italic" },
      ],
    });
    markPdfFontFamilyRegistered(spec.family);
  }
}

/**
 * Compiles a real PDF Buffer in Node.js (used by automated Vitest binary inspection tests).
 */
export async function generateCVPdfBuffer(
  document: CVDocument
): Promise<GeneratedPdfBufferResult> {
  ensureNodePdfFontsRegistered();
  const viewModel = buildNormalizedCV(document);
  const element = renderPdfDocumentElement(viewModel);
  const buffer = await renderToBuffer(element);
  const filename = sanitizeFilename(document.personalInfo.fullName, "pdf", "CV");

  return { buffer, filename };
}