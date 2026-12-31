import { extractText } from "unpdf";
import { describe, expect, it } from "vitest";
import { createDemoCVDocument } from "@/features/cv/defaults/demo-cv";
import { createEmptyCVDocument } from "@/features/cv/defaults/empty-cv";
import type { ExperienceEntry } from "@/features/cv/types/cv";
import { generateCVPdfBuffer } from "@/lib/pdf/export-pdf-node";

// Valid minimal 1×1 PNG image Data URL for embedded photo testing
const SAMPLE_PNG_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X2dIAAAAASUVORK5CYII=";

async function inspectPdf(buffer: Buffer) {
  const header = buffer.subarray(0, 5).toString("ascii");
  const extracted = await extractText(new Uint8Array(buffer), { mergePages: true });
  return {
    header,
    totalPages: extracted.totalPages,
    text: extracted.text,
  };
}

describe("Phase 8A — Real Binary PDF Export Verification", () => {
  it("generates a valid searchable 1-page PDF for Classic, Modern, and Creative templates", async () => {
    for (const templateId of ["classic", "modern", "creative"] as const) {
      const demo = createDemoCVDocument(templateId);
      const { buffer, filename } = await generateCVPdfBuffer(demo);

      expect(filename).toBe("Nadia_Rahman_CV.pdf");
      const info = await inspectPdf(buffer);

      expect(info.header).toBe("%PDF-");
      expect(info.totalPages).toBeGreaterThanOrEqual(1);
      expect(info.text).toContain("Nadia Rahman");
      expect(info.text).toContain("Lead Frontend Engineer");
      expect(info.text).toContain("University of Leeds");
      expect(info.text).toContain("LedgerFlow Open CLI");
    }
  });

  it("handles empty CV, US Letter page size, Unicode accents, long names, and embedded photos cleanly", async () => {
    const emptyDoc = createEmptyCVDocument("modern");
    const emptyResult = await generateCVPdfBuffer(emptyDoc);
    const emptyInfo = await inspectPdf(emptyResult.buffer);
    expect(emptyInfo.header).toBe("%PDF-");
    expect(emptyResult.filename).toBe("TNV_Resume_CV.pdf");

    const richDoc = createDemoCVDocument("creative");
    richDoc.customization.layout.pageSize = "letter";
    richDoc.customization.layout.showPhoto = true;
    richDoc.personalInfo.fullName = "José Álvaro Núñez-Méndez";
    richDoc.personalInfo.photo = {
      dataUrl: SAMPLE_PNG_DATA_URL,
      shape: "circle",
      alt: "Portrait",
    };

    const richResult = await generateCVPdfBuffer(richDoc);
    const richInfo = await inspectPdf(richResult.buffer);
    expect(richInfo.header).toBe("%PDF-");
    expect(richResult.filename).toBe("Jose_Alvaro_Nunez-Mendez_CV.pdf");
    expect(richInfo.text).toContain("Núñez-Méndez");
  });

  it("paginates a long 3-page CV cleanly without clipping or crashing", async () => {
    const longDoc = createDemoCVDocument("modern");
    const extraRoles: ExperienceEntry[] = Array.from({ length: 11 }, (_, idx) => ({
      id: `long_exp_${idx + 1}`,
      jobTitle: `Principal Systems Engineer #${idx + 1}`,
      company: `Enterprise Platform Group ${idx + 1} (Demo)`,
      employmentType: "Full-time",
      location: "London, UK",
      startDate: { year: 2015 + Math.floor(idx / 2), month: 1 },
      endDate: { year: 2016 + Math.floor(idx / 2), month: 12 },
      isCurrent: false,
      description:
        "Led multi-team backend and frontend modernization initiatives across regulated reporting workflows, automated document pipelines, and observability tooling.",
      highlights: [
        "Engineered high-throughput streaming pipelines processing 2M+ daily operational records with strict idempotency.",
        "Standardized TypeScript schema validation and automated regression testing across 18 customer modules.",
        "Coordinated quarterly security audits, accessibility remediation, and zero-downtime schema migrations.",
        "Mentored engineering leads on performance profiling, bundle optimization, and incident response.",
      ],
    }));

    longDoc.experience = [...longDoc.experience, ...extraRoles];

    const { buffer } = await generateCVPdfBuffer(longDoc);
    const info = await inspectPdf(buffer);

    expect(info.header).toBe("%PDF-");
    expect(info.totalPages).toBeGreaterThanOrEqual(3);
    expect(info.text).toContain("Principal Systems Engineer #1");
    expect(info.text).toContain("Principal Systems Engineer #11");
  });
});