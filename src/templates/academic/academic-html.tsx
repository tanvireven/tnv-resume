import type { NormalizedCVViewModel } from "@/features/cv/types/cv";
import { RenderSectionBody } from "@/templates/shared/section-renderers";
import { resolveHtmlTokens } from "@/templates/shared/template-tokens";

interface AcademicHtmlTemplateProps {
  viewModel: NormalizedCVViewModel;
}

export function AcademicHtmlTemplate({ viewModel }: AcademicHtmlTemplateProps) {
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;
  const tokens = resolveHtmlTokens(customization);

  const isCentered = layout.headerAlignment === "center";

  return (
    <div
      data-template-id="academic"
      data-template-layout="single-column"
      className="w-full"
      style={{
        backgroundColor: colors.background,
        color: colors.body,
        fontFamily: tokens.bodyFont,
        fontSize: `${tokens.bodySizePx}px`,
        lineHeight: tokens.lineHeight,
        letterSpacing: tokens.letterSpacing,
        padding: `${tokens.pagePaddingPx}px`,
        minHeight: `${tokens.pageMinHeightPx}px`,
      }}
    >
      {/* Scholarly Academic Header */}
      <header
        className={isCentered ? "pb-4 text-center" : "pb-4 text-left"}
        style={{
          borderBottom: layout.showDividers ? `1.5px solid ${colors.heading}` : "none",
        }}
      >
        <p
          className="mb-1 uppercase tracking-[0.2em]"
          style={{ fontSize: `${tokens.metaSizePx - 1.5}px`, color: colors.muted }}
        >
          Curriculum Vitae
        </p>

        {personalInfo.fullName ? (
          <h1
            style={{
              fontFamily: tokens.headingFont,
              fontSize: `${tokens.nameSizePx}px`,
              fontWeight: tokens.headingWeight,
              color: colors.heading,
              lineHeight: 1.18,
            }}
          >
            {personalInfo.fullName}
          </h1>
        ) : null}

        {personalInfo.headline ? (
          <p
            className="mt-1 italic"
            style={{ fontSize: `${tokens.headlineSizePx}px`, color: colors.body }}
          >
            {personalInfo.headline}
          </p>
        ) : null}

        <div
          className={
            isCentered
              ? "mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1"
              : "mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1"
          }
          style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}
        >
          {personalInfo.addressLine || personalInfo.locationLine ? (
            <span>{personalInfo.addressLine || personalInfo.locationLine}</span>
          ) : null}
          {personalInfo.email ? <span>{personalInfo.email}</span> : null}
          {personalInfo.phone ? <span>{personalInfo.phone}</span> : null}
        </div>

        {personalInfo.links.length > 0 ? (
          <div
            className={
              isCentered
                ? "mt-1 flex flex-wrap justify-center gap-x-3 gap-y-0.5"
                : "mt-1 flex flex-wrap gap-x-3 gap-y-0.5"
            }
            style={{ fontSize: `${tokens.metaSizePx}px` }}
          >
            {personalInfo.links.map((link) => (
              <a
                key={link.id}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-black/25 underline-offset-2"
                style={{ color: colors.primary }}
              >
                {link.displayText}
              </a>
            ))}
          </div>
        ) : null}

        {personalInfo.optionalDetails.length > 0 ? (
          <p
            className="mt-1.5"
            style={{ fontSize: `${tokens.metaSizePx - 0.5}px`, color: colors.muted }}
          >
            {personalInfo.optionalDetails
              .map((d) => `${d.label}: ${d.value}`)
              .join("  ·  ")}
          </p>
        ) : null}
      </header>

      {/* Scholarly Sections */}
      <div
        className="mt-6 flex flex-col"
        style={{ gap: `${tokens.sectionGapPx}px` }}
      >
        {sections.map((section) => (
          <section key={section.key}>
            <h2
              className="mb-2.5 uppercase tracking-[0.14em]"
              style={{
                fontFamily: tokens.headingFont,
                fontSize: `${tokens.sectionTitleSizePx}px`,
                fontWeight: tokens.headingWeight,
                color: colors.heading,
                paddingBottom: layout.showDividers ? "4px" : "0px",
                borderBottom: layout.showDividers ? `1px solid ${colors.heading}` : "none",
              }}
            >
              {section.title}
            </h2>
            <RenderSectionBody
              section={section}
              customization={customization}
              tokens={tokens}
              variant="academic"
            />
          </section>
        ))}
      </div>
    </div>
  );
}