import { pdf } from "@react-pdf/renderer";
import type { CVDocument } from "@/features/cv/types/cv";
import { buildNormalizedCV } from "@/features/cv/utils/normalize-cv";
import { sanitizeFilename } from "@/features/cv/utils/sanitize";
import { ensurePdfFontsRegistered } from "@/lib/pdf/fonts";
import { renderPdfDocumentElement } from "@/templates/render-pdf-template";

export interface GeneratedPdfBlobResult {
  blob: Blob;
  filename: string;
}

/**
 * Compiles a searchable, watermark-free PDF Blob directly inside the browser.
 */
export async function generateCVPdfBlob(document: CVDocument): Promise<GeneratedPdfBlobResult> {
  await ensurePdfFontsRegistered();
  const viewModel = buildNormalizedCV(document);
  const element = renderPdfDocumentElement(viewModel);
  const blob = await pdf(element).toBlob();
  const filename = sanitizeFilename(document.personalInfo.fullName, "pdf", "CV");

  return { blob, filename };
}

/**
 * Generates and triggers an immediate browser download of the compiled PDF.
 */
export async function downloadCVPdf(document: CVDocument): Promise<{ filename: string }> {
  const { blob, filename } = await generateCVPdfBlob(document);
  const objectUrl = URL.createObjectURL(blob);

  try {
    const anchor = window.document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = filename;
    anchor.rel = "noopener";
    window.document.body.appendChild(anchor);
    anchor.click();
    window.document.body.removeChild(anchor);
  } finally {
    window.setTimeout(() => {
      URL.revokeObjectURL(objectUrl);
    }, 1000);
  }

  return { filename };
}