// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { SectionSidebar } from "@/components/builder/section-sidebar";
import { EducationSection } from "@/components/builder/sections/education-section";
import { ExperienceSection } from "@/components/builder/sections/experience-section";
import { PersonalInfoSection } from "@/components/builder/sections/personal-info-section";
import { SkillsSection } from "@/components/builder/sections/skills-section";
import { createEmptyCVDocument } from "@/features/cv/defaults/empty-cv";
import { useCVStore } from "@/features/cv/state/cv-store";

describe("Phase 4 — Builder Section Component Tests", () => {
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

  it("updates personal information and surfaces inline email/URL validation errors", async () => {
    const user = userEvent.setup();
    render(<PersonalInfoSection />);

    const nameInput = screen.getByLabelText(/Full name/i);
    await user.type(nameInput, "Tariq Hasan");
    expect(useCVStore.getState().document.personalInfo.fullName).toBe("Tariq Hasan");

    const emailInput = screen.getByLabelText(/^Email$/i);
    await user.type(emailInput, "not-an-email");
    expect(screen.getByRole("alert")).toHaveTextContent(/valid email address/i);

    const websiteInput = screen.getByLabelText(/^Website$/i);
    await user.type(websiteInput, "javascript:alert(1)");
    expect(screen.getAllByRole("alert").some((el) => /valid http/i.test(el.textContent ?? ""))).toBe(
      true
    );
  });

  it("adds, validates dates, duplicates, and removes work experience entries", async () => {
    const user = userEvent.setup();
    render(<ExperienceSection />);

    await user.click(screen.getByRole("button", { name: /Add experience/i }));
    expect(useCVStore.getState().document.experience).toHaveLength(1);

    const titleInput = screen.getByLabelText(/Job title/i);
    await user.type(titleInput, "Backend Engineer");
    expect(useCVStore.getState().document.experience[0]?.jobTitle).toBe("Backend Engineer");

    // Set start year 2024 and end year 2022 -> should render chronological error
    await user.selectOptions(screen.getByLabelText(/Start date year/i), "2024");
    await user.selectOptions(screen.getByLabelText(/End date year/i), "2022");
    expect(screen.getByRole("alert")).toHaveTextContent(/End date cannot be earlier/i);

    // Duplicate entry
    await user.click(screen.getByRole("button", { name: /Duplicate Backend Engineer/i }));
    expect(useCVStore.getState().document.experience).toHaveLength(2);

    // Remove first entry
    const removeButtons = screen.getAllByRole("button", { name: /Remove Backend Engineer/i });
    await user.click(removeButtons[0]!);
    expect(useCVStore.getState().document.experience).toHaveLength(1);
  });

  it("adds and removes education entries", async () => {
    const user = userEvent.setup();
    render(<EducationSection />);

    await user.click(screen.getByRole("button", { name: /Add education/i }));
    expect(useCVStore.getState().document.education).toHaveLength(1);

    const institutionInput = screen.getByLabelText(/Institution/i);
    await user.type(institutionInput, "State Technical University");
    expect(useCVStore.getState().document.education[0]?.institution).toBe(
      "State Technical University"
    );

    await user.click(screen.getByRole("button", { name: /Remove State Technical University/i }));
    expect(useCVStore.getState().document.education).toHaveLength(0);
  });

  it("adds skill groups, adds comma-separated skills, and switches display style", async () => {
    const user = userEvent.setup();
    render(<SkillsSection />);

    await user.click(screen.getByRole("button", { name: /Add skill group/i }));
    const addInput = screen.getByLabelText(/Add skills/i);
    await user.type(addInput, "TypeScript, PostgreSQL{enter}");

    const group = useCVStore.getState().document.skills[0];
    expect(group?.items.map((item) => item.name)).toEqual(["TypeScript", "PostgreSQL"]);

    await user.click(screen.getByRole("button", { name: /Plain Text/i }));
    expect(useCVStore.getState().document.customization.layout.skillDisplayStyle).toBe("plain");
  });

  it("reorders sections via keyboard buttons, toggles visibility, and confirms section reset", async () => {
    const user = userEvent.setup();
    useCVStore.getState().updatePersonalInfo({ fullName: "Nadia Rahman" });
    render(<SectionSidebar />);

    const initialOrder = [...useCVStore.getState().document.sectionOrder];
    expect(initialOrder[0]).toBe("summary");
    expect(initialOrder[1]).toBe("experience");

    // Keyboard Move Up on Experience -> swaps with Summary
    await user.click(screen.getByRole("button", { name: /Move Experience up/i }));
    expect(useCVStore.getState().document.sectionOrder[0]).toBe("experience");
    expect(useCVStore.getState().document.sectionOrder[1]).toBe("summary");

    // Hide Summary
    await user.click(screen.getByRole("button", { name: /Hide Summary from CV/i }));
    expect(useCVStore.getState().document.hiddenSections).toContain("summary");

    // Reset current section (Personal Info) with confirmation dialog
    await user.click(screen.getByRole("button", { name: /Reset current section/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^Reset section$/i }));
    expect(useCVStore.getState().document.personalInfo.fullName).toBe("");
  });
});