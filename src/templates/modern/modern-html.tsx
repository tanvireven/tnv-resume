import { Globe, Mail, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import type { NormalizedCVViewModel } from "@/features/cv/types/cv";
import { RenderSectionBody } from "@/templates/shared/section-renderers";
import { resolveHtmlTokens } from "@/templates/shared/template-tokens";

interface ModernHtmlTemplateProps {
  viewModel: NormalizedCVViewModel;
}

export function ModernHtmlTemplate({ viewModel }: ModernHtmlTemplateProps) {
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;
  const tokens = resolveHtmlTokens(customization);

  const isCentered = layout.headerAlignment === "center";

  return (
    <div
      data-template-id="modern"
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
      {/* Modern Contemporary Header */}
      <header
        className={
          isCentered
            ? "flex flex-col items-center text-center"
            : "flex items-start justify-between gap-6"
        }
        style={{
          paddingBottom: "18px",
          borderBottom: layout.showDividers ? "1px solid #E5E7EB" : "none",
        }}
      >
        <div className="min-w-0 flex-1">
          {personalInfo.fullName ? (
            <h1
              style={{
                fontFamily: tokens.headingFont,
                fontSize: `${tokens.nameSizePx + 1}px`,
                fontWeight: tokens.headingWeight,
                color: colors.heading,
                letterSpacing: "-0.025em",
                lineHeight: 1.12,
              }}
            >
              {personalInfo.fullName}
            </h1>
          ) : null}

          {personalInfo.headline ? (
            <p
              className="mt-1 font-semibold"
              style={{
                fontSize: `${tokens.headlineSizePx}px`,
                color: colors.primary,
              }}
            >
              {personalInfo.headline}
            </p>
          ) : null}

          <div
            className={
              isCentered
                ? "mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5"
                : "mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5"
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

            {personalInfo.links.map((link) => (
              <a
                key={link.id}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium hover:underline"
                style={{ color: colors.primary }}
              >
                {layout.showIcons ? <Globe className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                <span>{link.displayText}</span>
              </a>
            ))}
          </div>

          {personalInfo.optionalDetails.length > 0 ? (
            <div
              className={
                isCentered
                  ? "mt-2 flex flex-wrap justify-center gap-x-4"
                  : "mt-2 flex flex-wrap gap-x-4"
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
            width={82}
            height={82}
            unoptimized
            className={
              personalInfo.photo.shape === "circle"
                ? "h-20 w-20 shrink-0 rounded-full border-2 object-cover"
                : personalInfo.photo.shape === "rounded"
                  ? "h-20 w-20 shrink-0 rounded-xl border-2 object-cover"
                  : "h-20 w-20 shrink-0 rounded-none border-2 object-cover"
            }
            style={{ borderColor: `${colors.primary}30` }}
          />
        ) : null}
      </header>

      {/* Sections with Signature Vertical Accent Bar */}
      <div
        className="mt-6 flex flex-col"
        style={{ gap: `${tokens.sectionGapPx}px` }}
      >
        {sections.map((section) => (
          <section key={section.key}>
            <div className="mb-2.5 flex items-center gap-2.5">
              <span
                className="h-4 w-1 shrink-0 rounded-full"
                style={{ backgroundColor: colors.primary }}
                aria-hidden="true"
              />
              <h2
                className="uppercase tracking-[0.09em]"
                style={{
                  fontFamily: tokens.headingFont,
                  fontSize: `${tokens.sectionTitleSizePx}px`,
                  fontWeight: tokens.headingWeight,
                  color: colors.heading,
                }}
              >
                {section.title}
              </h2>
              {layout.showDividers ? (
                <span className="h-px flex-1 bg-[#E5E7EB]" aria-hidden="true" />
              ) : null}
            </div>

            <RenderSectionBody
              section={section}
              customization={customization}
              tokens={tokens}
              variant="modern"
            />
          </section>
        ))}
      </div>
    </div>
  );
}