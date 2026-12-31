import type { NormalizedCVViewModel } from "@/features/cv/types/cv";
import { RenderSectionBody } from "@/templates/shared/section-renderers";
import { resolveHtmlTokens } from "@/templates/shared/template-tokens";

interface MinimalHtmlTemplateProps {
  viewModel: NormalizedCVViewModel;
}

export function MinimalHtmlTemplate({ viewModel }: MinimalHtmlTemplateProps) {
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;
  const tokens = resolveHtmlTokens(customization);

  const isCentered = layout.headerAlignment === "center";
  const contactItems = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.addressLine || personalInfo.locationLine,
  ].filter(Boolean);

  return (
    <div
      data-template-id="minimal"
      data-template-layout="single-column"
      className="w-full"
      style={{
        backgroundColor: colors.background,
        color: colors.body,
        fontFamily: tokens.bodyFont,
        fontSize: `${tokens.bodySizePx}px`,
        lineHeight: tokens.lineHeight,
        letterSpacing: tokens.letterSpacing,
        padding: `${tokens.pagePaddingPx + 4}px`,
        minHeight: `${tokens.pageMinHeightPx}px`,
      }}
    >
      {/* Minimal Monochrome Header */}
      <header className={isCentered ? "pb-5 text-center" : "pb-5 text-left"}>
        {personalInfo.fullName ? (
          <h1
            style={{
              fontFamily: tokens.headingFont,
              fontSize: `${tokens.nameSizePx}px`,
              fontWeight: 600,
              color: colors.heading,
              letterSpacing: "-0.02em",
              lineHeight: 1.15,
            }}
          >
            {personalInfo.fullName}
          </h1>
        ) : null}

        {personalInfo.headline ? (
          <p
            className="mt-1"
            style={{ fontSize: `${tokens.headlineSizePx}px`, color: colors.muted }}
          >
            {personalInfo.headline}
          </p>
        ) : null}

        {contactItems.length > 0 || personalInfo.links.length > 0 ? (
          <div
            className={
              isCentered
                ? "mt-2.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1"
                : "mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1"
            }
            style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}
          >
            {contactItems.map((item, idx) => (
              <span key={item} className="inline-flex items-center gap-2.5">
                {idx > 0 ? <span aria-hidden="true">/</span> : null}
                <span>{item}</span>
              </span>
            ))}

            {personalInfo.links.map((link) => (
              <span key={link.id} className="inline-flex items-center gap-2.5">
                {contactItems.length > 0 ? <span aria-hidden="true">/</span> : null}
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-black/25 underline-offset-2"
                  style={{ color: colors.heading }}
                >
                  {link.displayText}
                </a>
              </span>
            ))}
          </div>
        ) : null}

        {personalInfo.optionalDetails.length > 0 ? (
          <div
            className={
              isCentered
                ? "mt-1.5 flex flex-wrap justify-center gap-x-3"
                : "mt-1.5 flex flex-wrap gap-x-3"
            }
            style={{ fontSize: `${tokens.metaSizePx - 0.5}px`, color: colors.muted }}
          >
            {personalInfo.optionalDetails.map((detail) => (
              <span key={detail.label}>
                {detail.label}: {detail.value}
              </span>
            ))}
          </div>
        ) : null}
      </header>

      {/* Sections separated by delicate hairline top borders */}
      <div className="flex flex-col" style={{ gap: `${tokens.sectionGapPx}px` }}>
        {sections.map((section) => (
          <section
            key={section.key}
            style={{
              paddingTop: layout.showDividers ? "14px" : "0px",
              borderTop: layout.showDividers ? "1px solid #E5E7EB" : "none",
            }}
          >
            <h2
              className="mb-2.5 uppercase tracking-[0.16em]"
              style={{
                fontFamily: tokens.headingFont,
                fontSize: `${Math.max(10.5, tokens.sectionTitleSizePx - 0.5)}px`,
                fontWeight: 600,
                color: colors.muted,
              }}
            >
              {section.title}
            </h2>
            <RenderSectionBody
              section={section}
              customization={customization}
              tokens={tokens}
              variant="minimal"
            />
          </section>
        ))}
      </div>
    </div>
  );
}