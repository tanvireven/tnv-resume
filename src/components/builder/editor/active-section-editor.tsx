"use client";

import { ActivitySection } from "@/components/builder/sections/activity-section";
import { AwardsSection } from "@/components/builder/sections/awards-section";
import { CertificationsSection } from "@/components/builder/sections/certifications-section";
import { CustomSectionEditor } from "@/components/builder/sections/custom-section-editor";
import { EducationSection } from "@/components/builder/sections/education-section";
import { ExperienceSection } from "@/components/builder/sections/experience-section";
import { InterestsSection } from "@/components/builder/sections/interests-section";
import { LanguagesSection } from "@/components/builder/sections/languages-section";
import { PersonalInfoSection } from "@/components/builder/sections/personal-info-section";
import { ProjectsSection } from "@/components/builder/sections/projects-section";
import { PublicationsSection } from "@/components/builder/sections/publications-section";
import { ReferencesSection } from "@/components/builder/sections/references-section";
import { SkillsSection } from "@/components/builder/sections/skills-section";
import { SummarySection } from "@/components/builder/sections/summary-section";
import { useCVStore } from "@/features/cv/state/cv-store";
import type { CustomSectionKey, EditorSectionId } from "@/features/cv/types/cv";

function isCustomSectionId(id: EditorSectionId): id is CustomSectionKey {
  return id.startsWith("custom:");
}

export function ActiveSectionEditor() {
  const activeSection = useCVStore((state) => state.activeSection);

  if (isCustomSectionId(activeSection)) {
    const customId = activeSection.slice("custom:".length);
    return <CustomSectionEditor sectionId={customId} />;
  }

  switch (activeSection) {
    case "personal":
      return <PersonalInfoSection />;
    case "summary":
      return <SummarySection />;
    case "experience":
      return <ExperienceSection />;
    case "education":
      return <EducationSection />;
    case "skills":
      return <SkillsSection />;
    case "projects":
      return <ProjectsSection />;
    case "certifications":
      return <CertificationsSection />;
    case "languages":
      return <LanguagesSection />;
    case "awards":
      return <AwardsSection />;
    case "publications":
      return <PublicationsSection />;
    case "research":
    case "volunteer":
    case "leadership":
    case "training":
    case "conferences":
    case "memberships":
      return <ActivitySection sectionKey={activeSection} />;
    case "interests":
      return <InterestsSection />;
    case "references":
      return <ReferencesSection />;
  }
}