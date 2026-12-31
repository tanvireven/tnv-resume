import JSZip from "jszip";
import { extractText } from "unpdf";
import { describe, expect, it } from "vitest";
import { createDemoCVDocument } from "@/features/cv/defaults/demo-cv";
import { TEMPLATE_IDS } from "@/features/cv/types/cv";
import { generateCVDocxBuffer } from "@/lib/docx/export-docx";
import { generateCVPdfBuffer } from "@/lib/pdf/export-pdf-node";

describe("Phase 9B — All 10 Templates Binary PDF & DOCX Verification", () => {
  it(
    "exports valid searchable PDFs for all 10 templates",
    async () => {
      for (const templateId of TEMPLATE_IDS) {
        const doc = createDemoCVDocument(templateId);
        const { buffer, filename } = await generateCVPdfBuffer(doc);

        expect(filename).toBe("Nadia_Rahman_CV.pdf");
        expect(buffer.subarray(0, 5).toString("ascii")).toBe("%PDF-");

        const extracted = await extractText(new Uint8Array(buffer), { mergePages: true });
        expect(extracted.totalPages).toBeGreaterThanOrEqual(1);
        expect(extracted.text).toContain("Nadia Rahman");
        expect(extracted.text).toContain("Lead Frontend Engineer");
        expect(extracted.text).toContain("University of Leeds");
      }
    },
    30_000
  );

  it(
    "exports valid editable OOXML .docx files for all 10 templates",
    async () => {
      for (const templateId of TEMPLATE_IDS) {
        const doc = createDemoCVDocument(templateId);
        const { buffer, filename } = await generateCVDocxBuffer(doc);

        expect(filename).toBe("Nadia_Rahman_CV.docx");
        expect(buffer[0]).toBe(0x50); // P
        expect(buffer[1]).toBe(0x4b); // K

        const zip = await JSZip.loadAsync(buffer);
        const documentXml = (await zip.file("word/document.xml")?.async("string")) ?? "";
        const relsXml = (await zip.file("word/_rels/document.xml.rels")?.async("string")) ?? "";

        expect(documentXml).toContain("Nadia Rahman");
        expect(documentXml).toContain("Lead Frontend Engineer");
        expect(relsXml).toContain("https://github.com/nadia-rahman-demo");

        if (templateId === "tech") {
          expect(documentXml).toContain("// WORK EXPERIENCE");
        }
        if (templateId === "academic") {
          expect(documentXml).toContain("CURRICULUM VITAE");
        }
      }
    },
    20_000
  );
});