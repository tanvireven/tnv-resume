import type { NormalizedCVViewModel } from "@/features/cv/types/cv";
import { RenderSectionBody } from "@/templates/shared/section-renderers";
import { resolveHtmlTokens } from "@/templates/shared/template-tokens";

interface ExecutiveHtmlTemplateProps {
  viewModel: NormalizedCVViewModel;
}

export function ExecutiveHtmlTemplate({ viewModel }: ExecutiveHtmlTemplateProps) {
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;
  const tokens = resolveHtmlTokens(customization);

  const isCentered = layout.headerAlignment === "center";

  return (
    <div
      data-template-id="executive"
      data-template-layout="single-column"
      className="w-full"
      style={{
        backgroundColor: colors.background,
        color: colors.body,
        fontFamily: tokens.bodyFont,
        fontSize: `${tokens.bodySizePx}px`,
        lineHeight: tokens.lineHeight,
        letterSpacing: tokens.letterSpacing,
        minHeight: `${tokens.pageMinHeightPx}px`,
      }}
    >
      {/* Signature Top Executive Accent Bar */}
      <div
        className="h-2 w-full"
        style={{ backgroundColor: colors.primary }}
        aria-hidden="true"
      />

      <div style={{ padding: `${tokens.pagePaddingPx}px` }}>
        {/* Executive Editorial Split Header */}
        <header
          className={
            isCentered
              ? "flex flex-col items-center pb-5 text-center"
              : "flex items-end justify-between gap-6 pb-5"
          }
          style={{
            borderBottom: layout.showDividers ? `1.5px solid ${colors.primary}` : "none",
          }}
        >
          <div className="min-w-0 flex-1">
            {personalInfo.fullName ? (
              <h1
                style={{
                  fontFamily: tokens.headingFont,
                  fontSize: `${tokens.nameSizePx + 2}px`,
                  fontWeight: tokens.headingWeight,
                  color: colors.heading,
                  letterSpacing: "-0.015em",
                  lineHeight: 1.12,
                }}
              >
                {personalInfo.fullName}
              </h1>
            ) : null}

            {personalInfo.headline ? (
              <p
                className="mt-1 font-medium uppercase tracking-[0.08em]"
                style={{
                  fontSize: `${tokens.metaSizePx + 0.5}px`,
                  color: colors.primary,
                }}
              >
                {personalInfo.headline}
              </p>
            ) : null}
          </div>

          <div
            className={
              isCentered
                ? "mt-3 flex flex-wrap justify-center gap-x-3 gap-y-1"
                : "shrink-0 space-y-0.5 text-right"
            }
            style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}
          >
            {personalInfo.email ? <p>{personalInfo.email}</p> : null}
            {personalInfo.phone ? <p>{personalInfo.phone}</p> : null}
            {personalInfo.addressLine || personalInfo.locationLine ? (
              <p>{personalInfo.addressLine || personalInfo.locationLine}</p>
            ) : null}
            {personalInfo.links.length > 0 ? (
              <div
                className={
                  isCentered
                    ? "flex flex-wrap justify-center gap-x-3"
                    : "flex flex-wrap justify-end gap-x-2.5"
                }
              >
                {personalInfo.links.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-black/20 underline-offset-2"
                    style={{ color: colors.primary }}
                  >
                    {link.displayText}
                  </a>
                ))}
              </div>
            ) : null}
            {personalInfo.optionalDetails.length > 0 ? (
              <p style={{ fontSize: `${tokens.metaSizePx - 0.5}px` }}>
                {personalInfo.optionalDetails
                  .map((d) => `${d.label}: ${d.value}`)
                  .join(" · ")}
              </p>
            ) : null}
          </div>
        </header>

        {/* Executive Sections */}
        <div
          className="mt-6 flex flex-col"
          style={{ gap: `${tokens.sectionGapPx}px` }}
        >
          {sections.map((section) => (
            <section key={section.key}>
              <h2
                className="mb-2.5 uppercase tracking-[0.13em]"
                style={{
                  fontFamily: tokens.headingFont,
                  fontSize: `${tokens.sectionTitleSizePx + 0.5}px`,
                  fontWeight: tokens.headingWeight,
                  color: colors.heading,
                  paddingBottom: layout.showDividers ? "4px" : "0px",
                  borderBottom: layout.showDividers ? `1px solid ${colors.primary}` : "none",
                }}
              >
                {section.title}
              </h2>
              <RenderSectionBody
                section={section}
                customization={customization}
                tokens={tokens}
                variant="executive"
              />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}