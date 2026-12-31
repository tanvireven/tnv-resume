// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { TemplateGalleryClient } from "@/components/templates/template-gallery-client";
import { createDemoCVDocument } from "@/features/cv/defaults/demo-cv";
import { createEmptyCVDocument } from "@/features/cv/defaults/empty-cv";
import { useCVStore } from "@/features/cv/state/cv-store";
import { buildNormalizedCV } from "@/features/cv/utils/normalize-cv";
import { RenderHtmlTemplate } from "@/templates/render-html-template";

describe("Phase 5 — Core 3 Template Rendering & Gallery Tests", () => {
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

  it("renders Classic, Modern, and Creative with distinct layout architectures from one model", () => {
    const classicVm = buildNormalizedCV(createDemoCVDocument("classic"));
    const modernVm = buildNormalizedCV(createDemoCVDocument("modern"));
    const creativeVm = buildNormalizedCV(createDemoCVDocument("creative"));

    const { container: classicEl } = render(<RenderHtmlTemplate viewModel={classicVm} />);
    expect(classicEl.querySelector('[data-template-id="classic"]')).toHaveAttribute(
      "data-template-layout",
      "single-column"
    );
    expect(classicEl.textContent).toContain("Nadia Rahman");

    const { container: modernEl } = render(<RenderHtmlTemplate viewModel={modernVm} />);
    expect(modernEl.querySelector('[data-template-id="modern"]')).toHaveAttribute(
      "data-template-layout",
      "single-column"
    );
    expect(modernEl.textContent).toContain("Lead Frontend Engineer");

    const { container: creativeEl } = render(<RenderHtmlTemplate viewModel={creativeVm} />);
    expect(creativeEl.querySelector('[data-template-id="creative"]')).toHaveAttribute(
      "data-template-layout",
      "two-column"
    );
    expect(creativeEl.querySelector("aside")).not.toBeNull();
    expect(creativeEl.textContent).toContain("Contact");
  });

  it("filters templates by search, layout, and ATS-conscious flag and opens the preview modal", async () => {
    const user = userEvent.setup();
    render(<TemplateGalleryClient />);

    // Starts with all 10 templates
    expect(screen.getByText(/Showing/i)).toHaveTextContent("Showing 10 of 10 templates");

    // Filter to Two-Column -> Creative only
    await user.click(screen.getByRole("button", { name: /^Two-Column$/i }));
    expect(screen.getByText(/Showing/i)).toHaveTextContent("Showing 1 of 10 templates");
    expect(screen.getByRole("heading", { name: "Creative" })).toBeInTheDocument();

    // Reset filters and search "Classic"
    await user.click(screen.getByRole("button", { name: /Reset filters/i }));
    await user.type(screen.getByLabelText(/Search templates/i), "Classic");
    expect(screen.getByText(/Showing/i)).toHaveTextContent("Showing 1 of 10 templates");

    // Open Preview Modal and dismiss with Escape
    await user.click(screen.getByRole("button", { name: /^Preview$/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Classic Template/i })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});