import { Globe, Mail, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import type { NormalizedCVViewModel } from "@/features/cv/types/cv";
import { RenderSectionBody } from "@/templates/shared/section-renderers";
import { resolveHtmlTokens } from "@/templates/shared/template-tokens";

interface GraduateHtmlTemplateProps {
  viewModel: NormalizedCVViewModel;
}

export function GraduateHtmlTemplate({ viewModel }: GraduateHtmlTemplateProps) {
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;
  const tokens = resolveHtmlTokens(customization);

  const isCentered = layout.headerAlignment === "center";

  return (
    <div
      data-template-id="graduate"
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
      {/* Graduate Left-Accented Header Card */}
      <header
        className={
          isCentered
            ? "flex flex-col items-center rounded-sm border-t-4 px-5 py-4 text-center"
            : "flex items-center justify-between gap-5 rounded-sm border-l-4 px-5 py-4"
        }
        style={{
          borderColor: colors.primary,
          backgroundColor: colors.sidebar,
        }}
      >
        <div className="min-w-0 flex-1">
          {personalInfo.fullName ? (
            <h1
              style={{
                fontFamily: tokens.headingFont,
                fontSize: `${tokens.nameSizePx}px`,
                fontWeight: tokens.headingWeight,
                color: colors.heading,
                letterSpacing: "-0.02em",
                lineHeight: 1.14,
              }}
            >
              {personalInfo.fullName}
            </h1>
          ) : null}

          {personalInfo.headline ? (
            <p
              className="mt-1 font-semibold"
              style={{ fontSize: `${tokens.headlineSizePx}px`, color: colors.primary }}
            >
              {personalInfo.headline}
            </p>
          ) : null}

          <div
            className={
              isCentered
                ? "mt-2.5 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1"
                : "mt-2.5 flex flex-wrap items-center gap-x-3.5 gap-y-1"
            }
            style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}
          >
            {personalInfo.email ? (
              <span className="inline-flex items-center gap-1.5">
                {layout.showIcons ? (
                  <Mail className="h-3.5 w-3.5" style={{ color: colors.primary }} aria-hidden="true" />
                ) : null}
                <span>{personalInfo.email}</span>
              </span>
            ) : null}
            {personalInfo.phone ? (
              <span className="inline-flex items-center gap-1.5">
                {layout.showIcons ? (
                  <Phone className="h-3.5 w-3.5" style={{ color: colors.primary }} aria-hidden="true" />
                ) : null}
                <span>{personalInfo.phone}</span>
              </span>
            ) : null}
            {personalInfo.addressLine || personalInfo.locationLine ? (
              <span className="inline-flex items-center gap-1.5">
                {layout.showIcons ? (
                  <MapPin className="h-3.5 w-3.5" style={{ color: colors.primary }} aria-hidden="true" />
                ) : null}
                <span>{personalInfo.addressLine || personalInfo.locationLine}</span>
              </span>
            ) : null}
          </div>

          {personalInfo.links.length > 0 ? (
            <div
              className={
                isCentered
                  ? "mt-2 flex flex-wrap justify-center gap-1.5"
                  : "mt-2 flex flex-wrap gap-1.5"
              }
            >
              {personalInfo.links.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border bg-white px-2.5 py-0.5 font-medium no-underline hover:underline"
                  style={{
                    fontSize: `${tokens.metaSizePx - 1}px`,
                    color: colors.primary,
                    borderColor: `${colors.primary}30`,
                  }}
                >
                  {layout.showIcons ? <Globe className="h-3 w-3" aria-hidden="true" /> : null}
                  <span>{link.displayText}</span>
                </a>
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
                  <strong>{detail.label}:</strong> {detail.value}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        {personalInfo.photo ? (
          <Image
            src={personalInfo.photo.dataUrl}
            alt={personalInfo.photo.alt}
            width={78}
            height={78}
            unoptimized
            className={
              personalInfo.photo.shape === "circle"
                ? "h-19 w-19 shrink-0 rounded-full border-2 border-white object-cover shadow-xs"
                : personalInfo.photo.shape === "rounded"
                  ? "h-19 w-19 shrink-0 rounded-xl border-2 border-white object-cover shadow-xs"
                  : "h-19 w-19 shrink-0 rounded-none border-2 border-white object-cover shadow-xs"
            }
          />
        ) : null}
      </header>

      {/* Sections */}
      <div
        className="mt-6 flex flex-col"
        style={{ gap: `${tokens.sectionGapPx}px` }}
      >
        {sections.map((section) => (
          <section key={section.key}>
            <h2
              className="mb-2.5 uppercase tracking-[0.1em]"
              style={{
                fontFamily: tokens.headingFont,
                fontSize: `${tokens.sectionTitleSizePx}px`,
                fontWeight: 700,
                color: colors.primary,
                paddingBottom: layout.showDividers ? "4px" : "0px",
                borderBottom: layout.showDividers ? `1.5px solid ${colors.primary}` : "none",
              }}
            >
              {section.title}
            </h2>
            <RenderSectionBody
              section={section}
              customization={customization}
              tokens={tokens}
              variant="graduate"
            />
          </section>
        ))}
      </div>
    </div>
  );
}