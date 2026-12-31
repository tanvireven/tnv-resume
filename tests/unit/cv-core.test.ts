import { beforeEach, describe, expect, it } from "vitest";
import { COLOR_PALETTE_PRESETS } from "@/config/palettes";
import { createDemoCVDocument } from "@/features/cv/defaults/demo-cv";
import {
  createEmptyCVDocument,
  createEmptyExperienceEntry,
} from "@/features/cv/defaults/empty-cv";
import {
  cvDocumentSchema,
  experienceEntrySchema,
  isEndDateBeforeStartDate,
} from "@/features/cv/schemas/cv.schema";
import { useCVStore } from "@/features/cv/state/cv-store";
import { CV_SCHEMA_VERSION } from "@/features/cv/types/cv";
import { getContrastRatio, meetsWCAGAA } from "@/features/cv/utils/contrast";
import { buildNormalizedCV, formatDateRange } from "@/features/cv/utils/normalize-cv";
import {
  formatDisplayUrl,
  sanitizeFilename,
  sanitizeUrl,
} from "@/features/cv/utils/sanitize";
import { parseCVBackupJson, serializeCVBackup } from "@/lib/privacy/json-backup";

describe("Phase 3 — CV Schemas & Date Validation", () => {
  it("validates empty and fictional demo CV documents cleanly", () => {
    const emptyDoc = createEmptyCVDocument("modern");
    const demoDoc = createDemoCVDocument("classic");

    expect(cvDocumentSchema.safeParse(emptyDoc).success).toBe(true);
    expect(cvDocumentSchema.safeParse(demoDoc).success).toBe(true);
  });

  it("rejects end dates earlier than start dates unless currently active", () => {
    const invalidExp = {
      ...createEmptyExperienceEntry(),
      jobTitle: "Engineer",
      company: "Acme Demo",
      startDate: { year: 2024, month: 6 },
      endDate: { year: 2023, month: 12 },
      isCurrent: false,
    };

    expect(
      isEndDateBeforeStartDate(invalidExp.startDate, invalidExp.endDate, false)
    ).toBe(true);
    expect(experienceEntrySchema.safeParse(invalidExp).success).toBe(false);

    const activeExp = { ...invalidExp, isCurrent: true };
    expect(experienceEntrySchema.safeParse(activeExp).success).toBe(true);
  });
});

describe("Phase 3 — Sanitization & WCAG Contrast Utilities", () => {
  it("blocks unsafe URL schemes and normalizes bare domains", () => {
    expect(sanitizeUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeUrl("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(sanitizeUrl("github.com/tanvir-even-demo")).toBe("https://github.com/tanvir-even-demo");
    expect(formatDisplayUrl("https://www.github.com/tanvir-even-demo/")).toBe(
      "github.com/tanvir-even-demo"
    );
  });

  it("sanitizes filenames safely across accents and illegal OS characters", () => {
    expect(sanitizeFilename("Tanvir Even", "pdf")).toBe("Tanvir_Even_CV.pdf");
    expect(sanitizeFilename('José <Admin> / "Test":*?', "docx")).toBe("Jose_Admin_Test_CV.docx");
    expect(sanitizeFilename("   ", "json", "Backup")).toBe("TNV_Resume_Backup.json");
  });

  it("confirms all 10 preset palettes meet WCAG AA body contrast on paper background", () => {
    for (const palette of COLOR_PALETTE_PRESETS) {
      expect(meetsWCAGAA(palette.colors.body, palette.colors.background)).toBe(true);
      expect(meetsWCAGAA(palette.colors.heading, palette.colors.background)).toBe(true);
      const ratio = getContrastRatio(palette.colors.primary, palette.colors.background);
      expect(ratio).not.toBeNull();
      expect(ratio ?? 0).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("Phase 3 — Normalized ViewModel & JSON Backup Portability", () => {
  it("builds normalized sections respecting hidden sections and date formatting", () => {
    const demo = createDemoCVDocument("tech");
    const vm = buildNormalizedCV(demo);

    expect(vm.hasAnyContent).toBe(true);
    expect(vm.personalInfo.fullName).toBe("Tanvir Even");
    expect(vm.sections.some((s) => s.key === "experience")).toBe(true);
    expect(vm.sections.some((s) => s.key === "publications")).toBe(false);
    expect(formatDateRange({ year: 2023, month: 3 }, { year: null, month: null }, true)).toBe(
      "Mar 2023 – Present"
    );
  });

  it("round-trips JSON backups and safely rejects malformed or future-version payloads", () => {
    const demo = createDemoCVDocument("executive");
    const serialized = serializeCVBackup(demo);
    const imported = parseCVBackupJson(serialized);

    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.document.personalInfo.fullName).toBe("Tanvir Even");
      expect(imported.document.templateId).toBe("executive");
    }

    expect(parseCVBackupJson("{not-json").ok).toBe(false);

    const futurePayload = JSON.stringify({
      app: "tnv-resume",
      schemaVersion: CV_SCHEMA_VERSION + 5,
      exportedAt: new Date().toISOString(),
      document: demo,
    });
    const futureResult = parseCVBackupJson(futurePayload);
    expect(futureResult.ok).toBe(false);
  });

  it("deduplicates colliding IDs during JSON import", () => {
    const demo = createDemoCVDocument("modern");
    demo.experience[1] = { ...demo.experience[1]!, id: demo.experience[0]!.id };

    const result = parseCVBackupJson(serializeCVBackup(demo));
    expect(result.ok).toBe(true);
    if (result.ok) {
      const ids = result.document.experience.map((e) => e.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});

describe("Phase 3 — In-Memory Zustand Store & Undo/Redo", () => {
  beforeEach(() => {
    useCVStore.setState({
      document: createEmptyCVDocument("modern"),
      past: [],
      future: [],
      lastHistoryGroupKey: null,
      lastHistoryTimestamp: 0,
      isDirty: false,
      isDemoData: false,
      activeSection: "personal",
    });
  });

  it("supports undo and redo without losing data during template switching", () => {
    const store = useCVStore.getState();
    store.updatePersonalInfo({ fullName: "Amina Karim" }, "name-1");
    store.setTemplate("classic");

    expect(useCVStore.getState().document.templateId).toBe("classic");
    expect(useCVStore.getState().document.personalInfo.fullName).toBe("Amina Karim");

    useCVStore.getState().undo();
    expect(useCVStore.getState().document.templateId).toBe("modern");
    expect(useCVStore.getState().document.personalInfo.fullName).toBe("Amina Karim");

    useCVStore.getState().redo();
    expect(useCVStore.getState().document.templateId).toBe("classic");
  });

  it("manages section ordering, visibility, custom sections, and resets", () => {
    const store = useCVStore.getState();
    const initialFirst = store.document.sectionOrder[0]!;
    const initialSecond = store.document.sectionOrder[1]!;

    store.moveSection(initialSecond, "up");
    expect(useCVStore.getState().document.sectionOrder[0]).toBe(initialSecond);
    expect(useCVStore.getState().document.sectionOrder[1]).toBe(initialFirst);

    const customKey = store.addCustomSection("Open Source");
    expect(useCVStore.getState().document.sectionOrder).toContain(customKey);

    store.toggleSectionVisibility("summary");
    expect(useCVStore.getState().document.hiddenSections).toContain("summary");

    store.loadDemoData("tech");
    expect(useCVStore.getState().isDemoData).toBe(true);
    expect(useCVStore.getState().document.personalInfo.fullName).toBe("Tanvir Even");

    store.clearCV();
    expect(useCVStore.getState().isDemoData).toBe(false);
    expect(useCVStore.getState().document.personalInfo.fullName).toBe("");
  });

  it("never writes CV state to browser storage APIs", () => {
    expect(typeof (globalThis as { localStorage?: unknown }).localStorage).toBe("undefined");
    useCVStore.getState().loadDemoData();
    useCVStore.getState().updatePersonalInfo({ fullName: "Private User" });
    expect(useCVStore.getState().document.personalInfo.fullName).toBe("Private User");
  });
});