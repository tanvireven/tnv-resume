import { Globe, Mail, MapPin, Phone } from "lucide-react";
import type { NormalizedCVViewModel } from "@/features/cv/types/cv";
import { RenderSectionBody } from "@/templates/shared/section-renderers";
import { resolveHtmlTokens } from "@/templates/shared/template-tokens";

interface ClassicHtmlTemplateProps {
  viewModel: NormalizedCVViewModel;
}

export function ClassicHtmlTemplate({ viewModel }: ClassicHtmlTemplateProps) {
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;
  const tokens = resolveHtmlTokens(customization);

  const isCentered = layout.headerAlignment === "center";
  const contactItems: Array<{ id: string; text: string; icon: "email" | "phone" | "location" }> =
    [];

  if (personalInfo.addressLine || personalInfo.locationLine) {
    contactItems.push({
      id: "location",
      text: personalInfo.addressLine || personalInfo.locationLine,
      icon: "location",
    });
  }
  if (personalInfo.email) {
    contactItems.push({ id: "email", text: personalInfo.email, icon: "email" });
  }
  if (personalInfo.phone) {
    contactItems.push({ id: "phone", text: personalInfo.phone, icon: "phone" });
  }

  return (
    <div
      data-template-id="classic"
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
      {/* Classic Formal Editorial Header */}
      <header
        className={isCentered ? "text-center" : "text-left"}
        style={{
          paddingBottom: "16px",
          borderBottom: layout.showDividers ? `2px solid ${colors.primary}` : "none",
        }}
      >
        {personalInfo.fullName ? (
          <h1
            style={{
              fontFamily: tokens.headingFont,
              fontSize: `${tokens.nameSizePx}px`,
              fontWeight: tokens.headingWeight,
              color: colors.heading,
              letterSpacing: "-0.01em",
              lineHeight: 1.18,
            }}
          >
            {personalInfo.fullName}
          </h1>
        ) : null}

        {personalInfo.headline ? (
          <p
            className="mt-1 font-medium"
            style={{
              fontSize: `${tokens.headlineSizePx}px`,
              color: colors.primary,
            }}
          >
            {personalInfo.headline}
          </p>
        ) : null}

        {contactItems.length > 0 ? (
          <div
            className={
              isCentered
                ? "mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1"
                : "mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1"
            }
            style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}
          >
            {contactItems.map((item, idx) => (
              <span key={item.id} className="inline-flex items-center gap-1.5">
                {idx > 0 ? <span aria-hidden="true">|</span> : null}
                {layout.showIcons ? (
                  item.icon === "email" ? (
                    <Mail className="h-3 w-3" aria-hidden="true" />
                  ) : item.icon === "phone" ? (
                    <Phone className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                  )
                ) : null}
                <span>{item.text}</span>
              </span>
            ))}
          </div>
        ) : null}

        {personalInfo.links.length > 0 ? (
          <div
            className={
              isCentered
                ? "mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1"
                : "mt-1 flex flex-wrap items-center gap-x-3 gap-y-1"
            }
            style={{ fontSize: `${tokens.metaSizePx}px` }}
          >
            {personalInfo.links.map((link, idx) => (
              <span key={link.id} className="inline-flex items-center gap-1.5">
                {idx > 0 ? (
                  <span style={{ color: colors.muted }} aria-hidden="true">
                    ·
                  </span>
                ) : null}
                {layout.showIcons ? (
                  <Globe className="h-3 w-3" style={{ color: colors.muted }} aria-hidden="true" />
                ) : null}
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
                ? "mt-1.5 flex flex-wrap justify-center gap-x-4"
                : "mt-1.5 flex flex-wrap gap-x-4"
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
      </header>

      {/* Secondary hairline accent rule characteristic of Classic print layout */}
      {layout.showDividers ? (
        <div
          className="mt-0.5 h-px w-full opacity-40"
          style={{ backgroundColor: colors.primary }}
          aria-hidden="true"
        />
      ) : null}

      {/* Sections */}
      <div
        className="mt-6 flex flex-col"
        style={{ gap: `${tokens.sectionGapPx}px` }}
      >
        {sections.map((section) => (
          <section key={section.key}>
            <h2
              className="mb-2.5 uppercase tracking-[0.12em]"
              style={{
                fontFamily: tokens.headingFont,
                fontSize: `${tokens.sectionTitleSizePx}px`,
                fontWeight: tokens.headingWeight,
                color: colors.primary,
                paddingBottom: layout.showDividers ? "4px" : "0px",
                borderBottom: layout.showDividers ? "1px solid #D1D5DB" : "none",
              }}
            >
              {section.title}
            </h2>
            <RenderSectionBody
              section={section}
              customization={customization}
              tokens={tokens}
              variant="classic"
            />
          </section>
        ))}
      </div>
    </div>
  );
}