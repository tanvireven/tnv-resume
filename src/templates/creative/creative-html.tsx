import { Globe, Mail, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import type { NormalizedCVViewModel, NormalizedSection } from "@/features/cv/types/cv";
import { CREATIVE_SIDEBAR_SECTIONS } from "@/templates/registry";
import { RenderSectionBody } from "@/templates/shared/section-renderers";
import { resolveHtmlTokens } from "@/templates/shared/template-tokens";

interface CreativeHtmlTemplateProps {
  viewModel: NormalizedCVViewModel;
}

const SIDEBAR_SECTION_SET = new Set<string>(CREATIVE_SIDEBAR_SECTIONS);

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CV";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "";
  return `${first}${last}`.toUpperCase();
}

export function CreativeHtmlTemplate({ viewModel }: CreativeHtmlTemplateProps) {
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;
  const tokens = resolveHtmlTokens(customization);

  const sidebarSections: NormalizedSection[] = [];
  const mainSections: NormalizedSection[] = [];

  for (const section of sections) {
    if (SIDEBAR_SECTION_SET.has(section.key)) {
      sidebarSections.push(section);
    } else {
      mainSections.push(section);
    }
  }

  const sidebarPercent = layout.sidebarRatio;
  const mainPercent = 100 - sidebarPercent;
  const pad = Math.max(24, tokens.pagePaddingPx - 12);

  return (
    <div
      data-template-id="creative"
      data-template-layout="two-column"
      className="grid w-full"
      style={{
        gridTemplateColumns: `${sidebarPercent}% ${mainPercent}%`,
        backgroundColor: colors.background,
        color: colors.body,
        fontFamily: tokens.bodyFont,
        fontSize: `${tokens.bodySizePx}px`,
        lineHeight: tokens.lineHeight,
        letterSpacing: tokens.letterSpacing,
        minHeight: `${tokens.pageMinHeightPx}px`,
      }}
    >
      {/* Left Structural Sidebar */}
      <aside
        className="flex flex-col border-r border-black/5"
        style={{
          backgroundColor: colors.sidebar,
          padding: `${pad}px`,
          gap: `${Math.max(16, tokens.sectionGapPx - 2)}px`,
        }}
      >
        {/* Identity Block */}
        <div className="space-y-3">
          {personalInfo.photo ? (
            <Image
              src={personalInfo.photo.dataUrl}
              alt={personalInfo.photo.alt}
              width={86}
              height={86}
              unoptimized
              className={
                personalInfo.photo.shape === "circle"
                  ? "h-21 w-21 rounded-full border-2 border-white object-cover shadow-xs"
                  : personalInfo.photo.shape === "rounded"
                    ? "h-21 w-21 rounded-xl border-2 border-white object-cover shadow-xs"
                    : "h-21 w-21 rounded-none border-2 border-white object-cover shadow-xs"
              }
            />
          ) : (
            <div
              className="flex h-14 w-14 items-center justify-center rounded-xl font-bold text-white shadow-xs"
              style={{
                backgroundColor: colors.primary,
                fontFamily: tokens.headingFont,
                fontSize: "18px",
              }}
              aria-hidden="true"
            >
              {getInitials(personalInfo.fullName)}
            </div>
          )}

          <div>
            {personalInfo.fullName ? (
              <h1
                style={{
                  fontFamily: tokens.headingFont,
                  fontSize: `${tokens.nameSizePx - 2}px`,
                  fontWeight: tokens.headingWeight,
                  color: colors.heading,
                  lineHeight: 1.15,
                  letterSpacing: "-0.02em",
                }}
              >
                {personalInfo.fullName}
              </h1>
            ) : null}

            {personalInfo.headline ? (
              <p
                className="mt-1 font-semibold"
                style={{
                  fontSize: `${tokens.headlineSizePx - 1}px`,
                  color: colors.primary,
                }}
              >
                {personalInfo.headline}
              </p>
            ) : null}
          </div>
        </div>

        {/* Contact Stack */}
        {personalInfo.email ||
        personalInfo.phone ||
        personalInfo.locationLine ||
        personalInfo.addressLine ||
        personalInfo.links.length > 0 ? (
          <div className="space-y-1.5 border-t border-black/10 pt-4">
            <h2
              className="mb-2 uppercase tracking-[0.12em]"
              style={{
                fontFamily: tokens.headingFont,
                fontSize: `${tokens.sectionTitleSizePx - 1}px`,
                fontWeight: tokens.headingWeight,
                color: colors.primary,
              }}
            >
              Contact
            </h2>

            <div className="space-y-1.5" style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.body }}>
              {personalInfo.email ? (
                <p className="flex items-start gap-2 break-all">
                  {layout.showIcons ? (
                    <Mail
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: colors.primary }}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{personalInfo.email}</span>
                </p>
              ) : null}

              {personalInfo.phone ? (
                <p className="flex items-start gap-2">
                  {layout.showIcons ? (
                    <Phone
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: colors.primary }}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{personalInfo.phone}</span>
                </p>
              ) : null}

              {personalInfo.addressLine || personalInfo.locationLine ? (
                <p className="flex items-start gap-2">
                  {layout.showIcons ? (
                    <MapPin
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: colors.primary }}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{personalInfo.addressLine || personalInfo.locationLine}</span>
                </p>
              ) : null}

              {personalInfo.links.map((link) => (
                <p key={link.id} className="flex items-start gap-2 break-all">
                  {layout.showIcons ? (
                    <Globe
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: colors.primary }}
                      aria-hidden="true"
                    />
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
                </p>
              ))}

              {personalInfo.optionalDetails.map((detail) => (
                <p key={detail.label} style={{ fontSize: `${tokens.metaSizePx - 0.5}px`, color: colors.muted }}>
                  <strong>{detail.label}:</strong> {detail.value}
                </p>
              ))}
            </div>
          </div>
        ) : null}

        {/* Sidebar Sections */}
        {sidebarSections.map((section) => (
          <section key={section.key} className="border-t border-black/10 pt-4">
            <h2
              className="mb-2 uppercase tracking-[0.12em]"
              style={{
                fontFamily: tokens.headingFont,
                fontSize: `${tokens.sectionTitleSizePx - 1}px`,
                fontWeight: tokens.headingWeight,
                color: colors.primary,
              }}
            >
              {section.title}
            </h2>
            <RenderSectionBody
              section={section}
              customization={customization}
              tokens={tokens}
              variant="creative-sidebar"
            />
          </section>
        ))}
      </aside>

      {/* Right Main Narrative Canvas */}
      <div
        className="flex flex-col"
        style={{
          padding: `${tokens.pagePaddingPx}px`,
          gap: `${tokens.sectionGapPx}px`,
        }}
      >
        {mainSections.map((section) => (
          <section key={section.key}>
            <div className="mb-2.5 flex items-center gap-2">
              <h2
                className="uppercase tracking-[0.11em]"
                style={{
                  fontFamily: tokens.headingFont,
                  fontSize: `${tokens.sectionTitleSizePx}px`,
                  fontWeight: tokens.headingWeight,
                  color: colors.primary,
                }}
              >
                {section.title}
              </h2>
              {layout.showDividers ? (
                <span
                  className="h-px flex-1"
                  style={{ backgroundColor: `${colors.primary}28` }}
                  aria-hidden="true"
                />
              ) : null}
            </div>
            <RenderSectionBody
              section={section}
              customization={customization}
              tokens={tokens}
              variant="creative-main"
            />
          </section>
        ))}
      </div>
    </div>
  );
}