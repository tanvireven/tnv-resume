import type { NormalizedCVViewModel } from "@/features/cv/types/cv";
import { RenderSectionBody } from "@/templates/shared/section-renderers";
import { resolveHtmlTokens } from "@/templates/shared/template-tokens";

interface CompactHtmlTemplateProps {
  viewModel: NormalizedCVViewModel;
}

export function CompactHtmlTemplate({ viewModel }: CompactHtmlTemplateProps) {
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;
  const tokens = resolveHtmlTokens(customization);

  const isCentered = layout.headerAlignment === "center";
  const compactPad = Math.max(28, tokens.pagePaddingPx - 8);
  const compactGap = Math.max(12, tokens.sectionGapPx - 4);

  const contactItems = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.addressLine || personalInfo.locationLine,
  ].filter(Boolean);

  return (
    <div
      data-template-id="compact"
      data-template-layout="single-column"
      className="w-full"
      style={{
        backgroundColor: colors.background,
        color: colors.body,
        fontFamily: tokens.bodyFont,
        fontSize: `${tokens.bodySizePx}px`,
        lineHeight: Math.min(tokens.lineHeight, 1.42),
        letterSpacing: tokens.letterSpacing,
        padding: `${compactPad}px`,
        minHeight: `${tokens.pageMinHeightPx}px`,
      }}
    >
      {/* Space-Efficient Inline Split Header */}
      <header
        className={
          isCentered
            ? "flex flex-col items-center pb-2.5 text-center"
            : "flex items-baseline justify-between gap-4 pb-2.5"
        }
        style={{
          borderBottom: layout.showDividers ? `1.5px solid ${colors.primary}` : "none",
        }}
      >
        <div className="min-w-0">
          <div
            className={
              isCentered
                ? "flex flex-wrap items-baseline justify-center gap-x-2.5"
                : "flex flex-wrap items-baseline gap-x-2.5"
            }
          >
            {personalInfo.fullName ? (
              <h1
                style={{
                  fontFamily: tokens.headingFont,
                  fontSize: `${Math.max(21, tokens.nameSizePx - 3)}px`,
                  fontWeight: tokens.headingWeight,
                  color: colors.heading,
                  lineHeight: 1.12,
                }}
              >
                {personalInfo.fullName}
              </h1>
            ) : null}

            {personalInfo.headline ? (
              <span
                className="font-medium"
                style={{ fontSize: `${tokens.bodySizePx}px`, color: colors.primary }}
              >
                {personalInfo.headline}
              </span>
            ) : null}
          </div>

          {personalInfo.optionalDetails.length > 0 ? (
            <p
              className="mt-0.5"
              style={{ fontSize: `${tokens.metaSizePx - 0.5}px`, color: colors.muted }}
            >
              {personalInfo.optionalDetails
                .map((d) => `${d.label}: ${d.value}`)
                .join(" · ")}
            </p>
          ) : null}
        </div>

        <div
          className={
            isCentered
              ? "mt-1.5 flex flex-wrap justify-center gap-x-2.5 gap-y-0.5"
              : "shrink-0 text-right"
          }
          style={{ fontSize: `${tokens.metaSizePx - 0.3}px`, color: colors.muted }}
        >
          {contactItems.length > 0 ? <p>{contactItems.join(" · ")}</p> : null}
          {personalInfo.links.length > 0 ? (
            <div
              className={
                isCentered
                  ? "flex flex-wrap justify-center gap-x-2.5"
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
        </div>
      </header>

      {/* Dense Readable Sections */}
      <div className="mt-3.5 flex flex-col" style={{ gap: `${compactGap}px` }}>
        {sections.map((section) => (
          <section key={section.key}>
            <h2
              className="mb-1.5 uppercase tracking-[0.1em]"
              style={{
                fontFamily: tokens.headingFont,
                fontSize: `${Math.max(11, tokens.sectionTitleSizePx - 0.5)}px`,
                fontWeight: 700,
                color: colors.primary,
                paddingBottom: layout.showDividers ? "2px" : "0px",
                borderBottom: layout.showDividers ? `1px solid ${colors.primary}` : "none",
              }}
            >
              {section.title}
            </h2>
            <RenderSectionBody
              section={section}
              customization={customization}
              tokens={tokens}
              variant="compact"
            />
          </section>
        ))}
      </div>
    </div>
  );
}