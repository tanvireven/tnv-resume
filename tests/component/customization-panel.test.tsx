// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { CustomizationPanel } from "@/components/builder/customization/customization-panel";
import { createDemoCVDocument } from "@/features/cv/defaults/demo-cv";
import { useCVStore } from "@/features/cv/state/cv-store";

describe("Phase 7 — Customization Engine Component Tests", () => {
  beforeEach(() => {
    useCVStore.setState({
      document: createDemoCVDocument("modern"),
      past: [],
      future: [],
      lastHistoryGroupKey: null,
      lastHistoryTimestamp: 0,
      isDirty: false,
      isDemoData: true,
      activeSection: "personal",
      isCustomizeOpen: true,
    });
  });

  it("applies preset palettes, validates custom HEX colors, and warns on low WCAG contrast", async () => {
    const user = userEvent.setup();
    render(<CustomizationPanel />);

    // Default tab is Colors — click Emerald palette
    await user.click(screen.getByRole("button", { name: /Emerald/i }));
    expect(useCVStore.getState().document.customization.colors.primary).toBe("#047857");

    // Enter unreadable light yellow body text -> should trigger WCAG low-contrast warning
    const bodyHexInput = screen.getByLabelText(/^Body text$/i);
    await user.clear(bodyHexInput);
    await user.type(bodyHexInput, "#FFFFCC");
    expect(useCVStore.getState().document.customization.colors.body).toBe("#FFFFCC");
    expect(screen.getByRole("alert")).toHaveTextContent(/Low readability contrast detected/i);

    // One-click fix restores readable colors
    await user.click(screen.getByRole("button", { name: /Restore readable colors/i }));
    expect(useCVStore.getState().document.customization.colors.body).toBe("#1F2937");

    // Apply Monochrome Document Theme (distinguished from the Monochrome preset palette)
    await user.click(
      screen.getByRole("button", { name: /Monochrome Strict high-contrast/i })
    );
    expect(useCVStore.getState().document.customization.documentTheme).toBe("monochrome");
  });

  it("switches templates without losing CV data and supports preserving custom colors", async () => {
    const user = userEvent.setup();
    useCVStore.getState().updatePersonalInfo({ fullName: "Samira Hossain" });
    useCVStore.getState().updateColors({ primary: "#047857" });

    render(<CustomizationPanel />);

    await user.click(screen.getByRole("tab", { name: /Templates/i }));
    await user.click(screen.getByLabelText(/Keep my current colors/i));
    await user.click(screen.getByRole("button", { name: /Creative/i }));

    const nextDoc = useCVStore.getState().document;
    expect(nextDoc.templateId).toBe("creative");
    expect(nextDoc.personalInfo.fullName).toBe("Samira Hossain");
    expect(nextDoc.customization.colors.primary).toBe("#047857");
  });

  it("updates typography pairings, scale, and line height cleanly", async () => {
    const user = userEvent.setup();
    render(<CustomizationPanel />);

    await user.click(screen.getByRole("tab", { name: /Typography/i }));
    await user.selectOptions(screen.getByLabelText(/Heading font/i), "lora");
    await user.selectOptions(screen.getByLabelText(/Body font/i), "source-sans-3");
    await user.click(screen.getByRole("button", { name: /Comfortable/i }));
    await user.click(screen.getByRole("button", { name: /Relaxed/i }));

    const typo = useCVStore.getState().document.customization.typography;
    expect(typo.headingFont).toBe("lora");
    expect(typo.bodyFont).toBe("source-sans-3");
    expect(typo.fontSizeScale).toBe("lg");
    expect(typo.lineHeight).toBe("relaxed");
  });

  it("exposes template-specific layout controls and confirms Reset Style", async () => {
    const user = userEvent.setup();
    useCVStore.getState().setTemplate("creative", true);
    render(<CustomizationPanel />);

    await user.click(screen.getByRole("tab", { name: /Layout/i }));

    // Creative supports column ratio (28/32/36)
    await user.click(screen.getByRole("button", { name: /36% \/ 64%/i }));
    expect(useCVStore.getState().document.customization.layout.sidebarRatio).toBe(36);

    // Switch page size to US Letter
    await user.click(screen.getByRole("button", { name: /US Letter/i }));
    expect(useCVStore.getState().document.customization.layout.pageSize).toBe("letter");

    // Reset style with confirmation dialog -> restores Creative defaults (sidebarRatio 32, a4)
    await user.click(screen.getByRole("button", { name: /Reset style/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^Reset customization$/i }));

    expect(useCVStore.getState().document.customization.layout.sidebarRatio).toBe(32);
    expect(useCVStore.getState().document.customization.layout.pageSize).toBe("a4");
  });
});