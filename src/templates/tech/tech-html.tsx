import Image from "next/image";
import type { NormalizedCVViewModel } from "@/features/cv/types/cv";
import { RenderSectionBody } from "@/templates/shared/section-renderers";
import { resolveHtmlTokens } from "@/templates/shared/template-tokens";

interface TechHtmlTemplateProps {
  viewModel: NormalizedCVViewModel;
}

export function TechHtmlTemplate({ viewModel }: TechHtmlTemplateProps) {
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;
  const tokens = resolveHtmlTokens(customization);

  const isCentered = layout.headerAlignment === "center";
  const primaryRepoLink =
    personalInfo.links.find((l) => l.kind === "github") ??
    personalInfo.links.find((l) => l.kind === "portfolio") ??
    personalInfo.links[0] ??
    null;

  const secondaryLinks = personalInfo.links.filter((l) => l.id !== primaryRepoLink?.id);
  const contactItems = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.addressLine || personalInfo.locationLine,
  ].filter(Boolean);

  return (
    <div
      data-template-id="tech"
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
      {/* Engineering Header */}
      <header
        className={
          isCentered
            ? "flex flex-col items-center pb-4 text-center"
            : "flex items-start justify-between gap-5 pb-4"
        }
        style={{
          borderBottom: layout.showDividers ? "1px solid #E2E8F0" : "none",
        }}
      >
        <div className="min-w-0 flex-1">
          <div
            className={
              isCentered
                ? "flex flex-col items-center gap-1.5"
                : "flex flex-wrap items-baseline justify-between gap-3"
            }
          >
            {personalInfo.fullName ? (
              <h1
                style={{
                  fontFamily: tokens.headingFont,
                  fontSize: `${tokens.nameSizePx}px`,
                  fontWeight: tokens.headingWeight,
                  color: colors.heading,
                  letterSpacing: "-0.025em",
                  lineHeight: 1.12,
                }}
              >
                {personalInfo.fullName}
              </h1>
            ) : null}

            {primaryRepoLink ? (
              <a
                href={primaryRepoLink.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded px-2.5 py-0.5 font-medium text-white no-underline"
                style={{
                  backgroundColor: colors.primary,
                  fontFamily: tokens.monoFont,
                  fontSize: `${tokens.metaSizePx - 1}px`,
                }}
              >
                {primaryRepoLink.displayText}
              </a>
            ) : null}
          </div>

          {personalInfo.headline ? (
            <p
              className="mt-1 font-semibold"
              style={{ fontSize: `${tokens.headlineSizePx}px`, color: colors.primary }}
            >
              {personalInfo.headline}
            </p>
          ) : null}

          {contactItems.length > 0 || secondaryLinks.length > 0 ? (
            <div
              className={
                isCentered
                  ? "mt-2.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1"
                  : "mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1"
              }
              style={{
                fontFamily: tokens.monoFont,
                fontSize: `${tokens.metaSizePx - 0.8}px`,
                color: colors.muted,
              }}
            >
              {contactItems.map((item, idx) => (
                <span key={item} className="inline-flex items-center gap-2.5">
                  {idx > 0 ? <span aria-hidden="true">|</span> : null}
                  <span>{item}</span>
                </span>
              ))}

              {secondaryLinks.map((link) => (
                <span key={link.id} className="inline-flex items-center gap-2.5">
                  {contactItems.length > 0 ? <span aria-hidden="true">|</span> : null}
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-black/20 underline-offset-2"
                    style={{ color: colors.primary }}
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
              style={{
                fontFamily: tokens.monoFont,
                fontSize: `${tokens.metaSizePx - 1}px`,
                color: colors.muted,
              }}
            >
              {personalInfo.optionalDetails.map((detail) => (
                <span key={detail.label}>
                  {detail.label}: {detail.value}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        {personalInfo.photo ? (
          <Image
            src={personalInfo.photo.dataUrl}
            alt={personalInfo.photo.alt}
            width={74}
            height={74}
            unoptimized
            className={
              personalInfo.photo.shape === "circle"
                ? "h-18 w-18 shrink-0 rounded-full border object-cover"
                : personalInfo.photo.shape === "rounded"
                  ? "h-18 w-18 shrink-0 rounded-lg border object-cover"
                  : "h-18 w-18 shrink-0 rounded-none border object-cover"
            }
            style={{ borderColor: `${colors.primary}40` }}
          />
        ) : null}
      </header>

      {/* Engineering Sections with // Monospace Headings */}
      <div
        className="mt-5 flex flex-col"
        style={{ gap: `${tokens.sectionGapPx}px` }}
      >
        {sections.map((section) => (
          <section key={section.key}>
            <div className="mb-2.5 flex items-center gap-2.5">
              <h2
                className="uppercase tracking-[0.08em]"
                style={{
                  fontFamily: tokens.monoFont,
                  fontSize: `${tokens.sectionTitleSizePx}px`,
                  fontWeight: 600,
                  color: colors.primary,
                }}
              >
                {`// ${section.title}`}
              </h2>
              {layout.showDividers ? (
                <span className="h-px flex-1 bg-[#E2E8F0]" aria-hidden="true" />
              ) : null}
            </div>
            <RenderSectionBody
              section={section}
              customization={customization}
              tokens={tokens}
              variant="tech"
            />
          </section>
        ))}
      </div>
    </div>
  );
}