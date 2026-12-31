import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import { createDemoCVDocument } from "@/features/cv/defaults/demo-cv";
import { createEmptyCVDocument } from "@/features/cv/defaults/empty-cv";
import { generateCVDocxBuffer } from "@/lib/docx/export-docx";

// Valid minimal 1×1 PNG image Data URL for embedded image verification
const SAMPLE_PNG_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X2dIAAAAASUVORK5CYII=";

async function inspectDocx(buffer: Buffer) {
  // Verify ZIP local file header signature ("PK\x03\x04")
  const isZip =
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    buffer[2] === 0x03 &&
    buffer[3] === 0x04;

  const zip = await JSZip.loadAsync(buffer);
  const contentTypes = await zip.file("[Content_Types].xml")?.async("string");
  const documentXml = await zip.file("word/document.xml")?.async("string");
  const relsXml = await zip.file("word/_rels/document.xml.rels")?.async("string");
  const mediaFiles = Object.keys(zip.files).filter((name) => name.startsWith("word/media/"));

  return {
    isZip,
    contentTypes: contentTypes ?? "",
    documentXml: documentXml ?? "",
    relsXml: relsXml ?? "",
    mediaFiles,
  };
}

describe("Phase 8B — Real Binary Word DOCX Export Verification", () => {
  it("generates genuine editable OOXML .docx files for Classic, Modern, and Creative templates", async () => {
    for (const templateId of ["classic", "modern", "creative"] as const) {
      const demo = createDemoCVDocument(templateId);
      const { buffer, filename } = await generateCVDocxBuffer(demo);

      expect(filename).toBe("Nadia_Rahman_CV.docx");
      const info = await inspectDocx(buffer);

      expect(info.isZip).toBe(true);
      expect(info.contentTypes).toContain("wordprocessingml.document.main+xml");
      expect(info.documentXml).toContain("Nadia Rahman");
      expect(info.documentXml).toContain("Lead Frontend Engineer");
      expect(info.documentXml).toContain("University of Leeds");
      expect(info.documentXml).toContain("LedgerFlow Open CLI");
      expect(info.relsXml).toContain("https://github.com/nadia-rahman-demo");

      if (templateId === "creative") {
        // Two-column template defaults to native borderless Word table layout
        expect(info.documentXml).toContain("<w:tbl>");
      }
    }
  });

  it("supports ATS-safe single-column Word override for Creative template", async () => {
    const creativeDoc = createDemoCVDocument("creative");
    const { buffer } = await generateCVDocxBuffer(creativeDoc, "ats-single");
    const info = await inspectDocx(buffer);

    expect(info.isZip).toBe(true);
    expect(info.documentXml).toContain("Nadia Rahman");
    expect(info.documentXml).not.toContain("<w:tbl>");
  });

  it("handles empty CV, US Letter page geometry, Unicode names, and embedded photos cleanly", async () => {
    const emptyDoc = createEmptyCVDocument("modern");
    const emptyRes = await generateCVDocxBuffer(emptyDoc);
    const emptyInfo = await inspectDocx(emptyRes.buffer);
    expect(emptyInfo.isZip).toBe(true);
    expect(emptyRes.filename).toBe("TNV_Resume_CV.docx");

    const richDoc = createDemoCVDocument("modern");
    richDoc.customization.layout.pageSize = "letter";
    richDoc.customization.layout.showPhoto = true;
    richDoc.personalInfo.fullName = "José Álvaro Núñez-Méndez";
    richDoc.personalInfo.photo = {
      dataUrl: SAMPLE_PNG_DATA_URL,
      shape: "circle",
      alt: "Portrait",
    };

    const richRes = await generateCVDocxBuffer(richDoc);
    const richInfo = await inspectDocx(richRes.buffer);

    expect(richInfo.isZip).toBe(true);
    expect(richRes.filename).toBe("Jose_Alvaro_Nunez-Mendez_CV.docx");
    expect(richInfo.documentXml).toContain("José Álvaro Núñez-Méndez");
    // US Letter page width in TWIPs (12240)
    expect(richInfo.documentXml).toContain('w:w="12240"');
    expect(richInfo.mediaFiles.length).toBeGreaterThanOrEqual(1);
  });
});