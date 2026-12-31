import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ROUTES_TO_AUDIT = ["/", "/templates", "/builder", "/privacy", "/terms"] as const;

test.describe("Phase 10 — Automated WCAG 2.2 AA Accessibility Audits", () => {
  for (const route of ROUTES_TO_AUDIT) {
    test(`has zero critical or serious WCAG 2.2 AA violations on ${route}`, async ({ page }) => {
      await page.goto(route);
      await page.waitForLoadState("networkidle");

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();

      const blockingViolations = results.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious"
      );

      expect(
        blockingViolations,
        `Blocking accessibility violations on ${route}: ${JSON.stringify(
          blockingViolations.map((v) => ({ id: v.id, impact: v.impact, help: v.help })),
          null,
          2
        )}`
      ).toEqual([]);
    });
  }
});