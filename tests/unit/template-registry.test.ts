import { describe, expect, it } from "vitest";
import { TEMPLATE_IDS } from "@/features/cv/types/cv";
import { meetsWCAGAA } from "@/features/cv/utils/contrast";
import {
  getTemplateDefinition,
  isValidTemplateId,
  TEMPLATE_LIST,
  TEMPLATE_REGISTRY,
} from "@/templates/registry";
import { resolveHtmlTokens } from "@/templates/shared/template-tokens";

describe("Phase 5 — Template Registry & Token Invariants", () => {
  it("registers all 10 templates with valid metadata and accessible default contrast", () => {
    expect(TEMPLATE_LIST).toHaveLength(10);

    for (const id of TEMPLATE_IDS) {
      const def = getTemplateDefinition(id);
      expect(def.id).toBe(id);
      expect(def.name.length).toBeGreaterThan(0);
      expect(def.description.length).toBeGreaterThan(20);
      expect(def.recommendedFor.length).toBeGreaterThan(10);

      // Verify readable contrast on paper background for every template
      expect(
        meetsWCAGAA(
          def.defaultCustomization.colors.body,
          def.defaultCustomization.colors.background
        )
      ).toBe(true);
      expect(
        meetsWCAGAA(
          def.defaultCustomization.colors.heading,
          def.defaultCustomization.colors.background
        )
      ).toBe(true);

      // Verify readable body font floor even for compact scale
      const tokens = resolveHtmlTokens(def.defaultCustomization);
      expect(tokens.bodySizePx).toBeGreaterThanOrEqual(12.5);
    }
  });

  it("validates template IDs safely and defines Creative as two-column sidebar", () => {
    expect(isValidTemplateId("classic")).toBe(true);
    expect(isValidTemplateId("creative")).toBe(true);
    expect(isValidTemplateId("non-existent")).toBe(false);
    expect(isValidTemplateId(null)).toBe(false);

    expect(TEMPLATE_REGISTRY.classic.layout).toBe("single-column");
    expect(TEMPLATE_REGISTRY.modern.layout).toBe("single-column");
    expect(TEMPLATE_REGISTRY.creative.layout).toBe("two-column");
    expect(TEMPLATE_REGISTRY.creative.sidebarSections?.length).toBeGreaterThan(0);
  });
});