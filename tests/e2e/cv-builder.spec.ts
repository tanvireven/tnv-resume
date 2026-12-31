import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { expect, test } from "@playwright/test";

test.describe("Phase 10 — TNV Resume End-to-End User Journey", () => {
  test("completes full CV creation, customization, template switch, PDF/DOCX/JSON exports, reload privacy check, and JSON re-import", async ({
    page,
  }) => {
    // 1. Open landing page
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Build a CV that gets noticed/i })
    ).toBeVisible();

    // 2. Navigate to template gallery
    await page.getByRole("link", { name: /Explore templates/i }).first().click();
    await expect(page).toHaveURL(/\/templates/);
    await expect(
      page.getByRole("heading", { name: /CV & Resume Template Gallery/i })
    ).toBeVisible();

    // 3. Select Modern template
    await page.locator('a[href="/builder?template=modern"]').first().click();
    await expect(page).toHaveURL(/\/builder\?template=modern/);

    // 4. Enter Personal Information
    await page.getByLabel(/Full name/i).fill("Tariq Hasan");
    await page.getByLabel(/Professional headline/i).fill("Full-Stack Software Engineer");
    await page.getByLabel(/^Email$/i).fill("tariq.hasan@example.com");
    await page.getByLabel(/^Phone$/i).fill("+880 1711 000000");

    // 5. Add Education
    await page.getByRole("button", { name: /^Education/i }).click();
    await page.getByRole("button", { name: /Add education/i }).click();
    await page.getByLabel(/Institution/i).fill("Dhaka Technical University");
    await page.getByLabel(/^Degree$/i).fill("B.Sc. in CSE");

    // 6. Add Work Experience
    await page.getByRole("button", { name: /^Experience/i }).click();
    await page.getByRole("button", { name: /Add experience/i }).click();
    await page.getByLabel(/Job title/i).fill("Software Engineer");
    await page.getByLabel(/Company \/ Organization/i).fill("Northstar Systems Demo");

    // 7. Add Project
    await page.getByRole("button", { name: /^Projects/i }).click();
    await page.getByRole("button", { name: /Add project/i }).click();
    await page.getByLabel(/Project name/i).fill("OpenLedger CLI");

    // 8. Change Color in Customize panel
    await page.getByRole("button", { name: /^Customize$/i }).click();
    await page.getByRole("button", { name: /Emerald/i }).click();

    // 9. Switch template to Classic
    await page.locator("#toolbar-template-select").selectOption("classic");

    // 10. Confirm data remains intact in live preview
    const previewPage = page.locator('[data-preview-page="1"]');
    await expect(previewPage).toContainText("Tariq Hasan");
    await expect(previewPage).toContainText("Dhaka Technical University");
    await expect(previewPage).toContainText("Software Engineer");
    await expect(previewPage).toContainText("OpenLedger CLI");

    // 11. Export PDF & verify real %PDF- signature
    await page.getByRole("button", { name: /^Export/i }).click();
    const [pdfDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("menuitem", { name: /Download PDF/i }).click(),
    ]);
    expect(pdfDownload.suggestedFilename()).toBe("Tariq_Hasan_CV.pdf");
    const pdfPath = await pdfDownload.path();
    expect(pdfPath).toBeTruthy();
    if (pdfPath) {
      const pdfBytes = await fs.readFile(pdfPath);
      expect(pdfBytes.subarray(0, 5).toString("ascii")).toBe("%PDF-");
    }

    // 12. Export DOCX & verify real PK ZIP/OOXML signature
    await page.getByRole("button", { name: /^Export/i }).click();
    const [docxDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("menuitem", { name: /Download Word/i }).click(),
    ]);
    expect(docxDownload.suggestedFilename()).toBe("Tariq_Hasan_CV.docx");
    const docxPath = await docxDownload.path();
    expect(docxPath).toBeTruthy();
    if (docxPath) {
      const docxBytes = await fs.readFile(docxPath);
      expect(docxBytes[0]).toBe(0x50); // P
      expect(docxBytes[1]).toBe(0x4b); // K
    }

    // 13. Export JSON Backup
    await page.getByRole("button", { name: /^Export/i }).click();
    const [jsonDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("menuitem", { name: /Save JSON Backup/i }).click(),
    ]);
    expect(jsonDownload.suggestedFilename()).toBe("Tariq_Hasan_Backup.json");

    const tempBackupPath = path.join(os.tmpdir(), `tnv-resume-e2e-${Date.now()}.json`);
    await jsonDownload.saveAs(tempBackupPath);

    try {
      // Verify zero CV PII stored in browser localStorage
      const leakedStorage = await page.evaluate(() => {
        const entries: string[] = [];
        for (let i = 0; i < window.localStorage.length; i += 1) {
          const key = window.localStorage.key(i);
          if (!key) continue;
          const val = window.localStorage.getItem(key) ?? "";
          if (val.includes("Tariq") || val.includes("OpenLedger")) {
            entries.push(key);
          }
        }
        return entries;
      });
      expect(leakedStorage).toEqual([]);

      // 14. Reload (accepting beforeunload unsaved-data guard) -> verify blank state -> import JSON backup
      page.once("dialog", (dialog) => {
        void dialog.accept();
      });
      await page.reload();

      await expect(page.getByLabel(/Full name/i)).toHaveValue("");

      await page.locator('input[type="file"][accept*="json"]').setInputFiles(tempBackupPath);
      await expect(page.getByLabel(/Full name/i)).toHaveValue("Tariq Hasan");
      await expect(page.locator('[data-preview-page="1"]')).toContainText("Tariq Hasan");
    } finally {
      await fs.rm(tempBackupPath, { force: true });
    }
  });

  test("supports mobile viewport tab workflow with zero horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/builder");

    // Load demo data on mobile
    await page.getByRole("button", { name: /Demo data/i }).click();

    // Switch to Preview tab
    await page.getByRole("tab", { name: /^Preview$/i }).click();
    await expect(page.locator('[data-preview-page="1"]')).toContainText("Nadia Rahman");

    // Switch to Customize tab
    await page.getByRole("tab", { name: /^Customize$/i }).click();
    await expect(page.getByRole("heading", { name: /Customize Design/i })).toBeVisible();

    // Verify no horizontal page overflow
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
    );
    expect(hasOverflow).toBe(false);
  });

  test("supports keyboard navigation including skip link and Escape-to-close modal", async ({
    page,
  }) => {
    await page.goto("/");

    // First Tab focuses the accessible skip link
    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: /Skip to main content/i });
    await expect(skipLink).toBeFocused();

    // Open template preview modal on /templates and dismiss via Escape
    await page.goto("/templates");
    await page.getByRole("button", { name: /^Preview$/i }).first().click();
    await expect(page.getByRole("dialog")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).not.toBeVisible();
  });
});