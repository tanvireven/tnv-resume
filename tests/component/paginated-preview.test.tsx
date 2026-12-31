// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { PaginatedLivePreview } from "@/components/builder/preview/paginated-live-preview";
import { createDemoCVDocument } from "@/features/cv/defaults/demo-cv";
import { useCVStore } from "@/features/cv/state/cv-store";

describe("Phase 6 — Paginated Live Preview Controls & Fullscreen Modal", () => {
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
      zoom: 1,
      fitMode: "fit-width",
    });
  });

  it("renders page count, page size badge, zoom controls, and switches fit modes", async () => {
    const user = userEvent.setup();
    render(<PaginatedLivePreview />);

    expect(screen.getByText("Modern")).toBeInTheDocument();
    expect(screen.getByText("A4")).toBeInTheDocument();
    expect(screen.getByText(/1 page/i)).toBeInTheDocument();

    // Switch to Fit Page
    const fitPageBtn = screen.getByRole("button", { name: /Fit page/i });
    await user.click(fitPageBtn);
    expect(useCVStore.getState().fitMode).toBe("fit-page");

    // Click Zoom In -> switches fitMode to custom
    await user.click(screen.getByRole("button", { name: /Zoom in preview/i }));
    expect(useCVStore.getState().fitMode).toBe("custom");
  });

  it("opens and closes the accessible full-screen preview modal via button and Escape", async () => {
    const user = userEvent.setup();
    render(<PaginatedLivePreview />);

    await user.click(screen.getByRole("button", { name: /Open full-screen preview/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders two-column Creative template inside paginated viewport cleanly", () => {
    useCVStore.getState().loadDemoData("creative");
    const { container } = render(<PaginatedLivePreview />);

    const pageEl = container.querySelector('[data-preview-page="1"]');
    expect(pageEl).toHaveAttribute("data-template-id", "creative");
    expect(pageEl).toHaveAttribute("data-template-layout", "two-column");
    expect(pageEl?.textContent).toContain("Nadia Rahman");
  });
});