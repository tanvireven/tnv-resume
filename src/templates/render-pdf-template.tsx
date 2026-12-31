import type { ReactElement } from "react";
import type { DocumentProps } from "@react-pdf/renderer";
import type { NormalizedCVViewModel } from "@/features/cv/types/cv";
import { AcademicPdfDocument } from "@/templates/academic/academic-pdf";
import { ClassicPdfDocument } from "@/templates/classic/classic-pdf";
import { CompactPdfDocument } from "@/templates/compact/compact-pdf";
import { CreativePdfDocument } from "@/templates/creative/creative-pdf";
import { ExecutivePdfDocument } from "@/templates/executive/executive-pdf";
import { GraduatePdfDocument } from "@/templates/graduate/graduate-pdf";
import { MinimalPdfDocument } from "@/templates/minimal/minimal-pdf";
import { ModernPdfDocument } from "@/templates/modern/modern-pdf";
import { ProfessionalPdfDocument } from "@/templates/professional/professional-pdf";
import { TechPdfDocument } from "@/templates/tech/tech-pdf";

/**
 * Exhaustive PDF Template Dispatcher across all 10 dedicated templates.
 */
export function renderPdfDocumentElement(
  viewModel: NormalizedCVViewModel
): ReactElement<DocumentProps> {
  switch (viewModel.templateId) {
    case "classic":
      return <ClassicPdfDocument viewModel={viewModel} />;
    case "modern":
      return <ModernPdfDocument viewModel={viewModel} />;
    case "minimal":
      return <MinimalPdfDocument viewModel={viewModel} />;
    case "executive":
      return <ExecutivePdfDocument viewModel={viewModel} />;
    case "tech":
      return <TechPdfDocument viewModel={viewModel} />;
    case "creative":
      return <CreativePdfDocument viewModel={viewModel} />;
    case "academic":
      return <AcademicPdfDocument viewModel={viewModel} />;
    case "graduate":
      return <GraduatePdfDocument viewModel={viewModel} />;
    case "professional":
      return <ProfessionalPdfDocument viewModel={viewModel} />;
    case "compact":
      return <CompactPdfDocument viewModel={viewModel} />;
  }
}