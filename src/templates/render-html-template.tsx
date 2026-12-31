import type { NormalizedCVViewModel } from "@/features/cv/types/cv";
import { AcademicHtmlTemplate } from "@/templates/academic/academic-html";
import { ClassicHtmlTemplate } from "@/templates/classic/classic-html";
import { CompactHtmlTemplate } from "@/templates/compact/compact-html";
import { CreativeHtmlTemplate } from "@/templates/creative/creative-html";
import { ExecutiveHtmlTemplate } from "@/templates/executive/executive-html";
import { GraduateHtmlTemplate } from "@/templates/graduate/graduate-html";
import { MinimalHtmlTemplate } from "@/templates/minimal/minimal-html";
import { ModernHtmlTemplate } from "@/templates/modern/modern-html";
import { ProfessionalHtmlTemplate } from "@/templates/professional/professional-html";
import { TechHtmlTemplate } from "@/templates/tech/tech-html";

interface RenderHtmlTemplateProps {
  viewModel: NormalizedCVViewModel;
}

/**
 * Exhaustive HTML Template Engine dispatcher across all 10 dedicated templates.
 */
export function RenderHtmlTemplate({ viewModel }: RenderHtmlTemplateProps) {
  switch (viewModel.templateId) {
    case "classic":
      return <ClassicHtmlTemplate viewModel={viewModel} />;
    case "modern":
      return <ModernHtmlTemplate viewModel={viewModel} />;
    case "minimal":
      return <MinimalHtmlTemplate viewModel={viewModel} />;
    case "executive":
      return <ExecutiveHtmlTemplate viewModel={viewModel} />;
    case "tech":
      return <TechHtmlTemplate viewModel={viewModel} />;
    case "creative":
      return <CreativeHtmlTemplate viewModel={viewModel} />;
    case "academic":
      return <AcademicHtmlTemplate viewModel={viewModel} />;
    case "graduate":
      return <GraduateHtmlTemplate viewModel={viewModel} />;
    case "professional":
      return <ProfessionalHtmlTemplate viewModel={viewModel} />;
    case "compact":
      return <CompactHtmlTemplate viewModel={viewModel} />;
  }
}