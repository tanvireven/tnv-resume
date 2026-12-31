import { Document, Image, Link, Page, Text, View } from "@react-pdf/renderer";
import type { NormalizedCVViewModel, NormalizedSection } from "@/features/cv/types/cv";
import {
  PdfGlobeIcon,
  PdfMailIcon,
  PdfMapPinIcon,
  PdfPhoneIcon,
} from "@/lib/pdf/pdf-icons";
import { PdfSectionBlock } from "@/lib/pdf/pdf-section-renderers";
import { isPdfSupportedPhotoUrl, resolvePdfTokens } from "@/lib/pdf/pdf-tokens";
import { CREATIVE_SIDEBAR_SECTIONS } from "@/templates/registry";

interface CreativePdfDocumentProps {
  viewModel: NormalizedCVViewModel;
}

const SIDEBAR_SET = new Set<string>(CREATIVE_SIDEBAR_SECTIONS);

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CV";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "";
  return `${first}${last}`.toUpperCase();
}

export function CreativePdfDocument({ viewModel }: CreativePdfDocumentProps) {
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;
  const tokens = resolvePdfTokens(customization);

  const sidebarSections: NormalizedSection[] = [];
  const mainSections: NormalizedSection[] = [];

  for (const section of sections) {
    if (SIDEBAR_SET.has(section.key)) {
      sidebarSections.push(section);
    } else {
      mainSections.push(section);
    }
  }

  const sidebarPercent = layout.sidebarRatio;
  const mainPercent = 100 - sidebarPercent;
  const sidebarPad = Math.max(18, tokens.pagePaddingPt - 9);
  const mainPad = tokens.pagePaddingPt;

  const hasPhoto =
    personalInfo.photo !== null && isPdfSupportedPhotoUrl(personalInfo.photo.dataUrl);
  const photoRadius =
    personalInfo.photo?.shape === "circle"
      ? 31
      : personalInfo.photo?.shape === "rounded"
        ? 8
        : 0;

  const locationText = personalInfo.addressLine || personalInfo.locationLine;

  return (
    <Document
      title={personalInfo.fullName ? `${personalInfo.fullName} — CV` : "TNV Resume CV"}
      author={personalInfo.fullName || "TNV Resume"}
      creator="TNV Resume"
    >
      <Page
        size={tokens.pageSize}
        style={{
          backgroundColor: colors.background,
          color: colors.body,
          fontFamily: tokens.bodyFont,
          fontSize: tokens.bodySizePt,
          lineHeight: tokens.lineHeight,
          letterSpacing: tokens.letterSpacingPt,
          position: "relative",
        }}
      >
        {/* Fixed Full-Height Sidebar Tint Rail (repeats seamlessly across Page 1, 2, 3+) */}
        <View
          fixed
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            width: `${sidebarPercent}%`,
            backgroundColor: colors.sidebar,
            borderRightWidth: 0.75,
            borderRightColor: "#E5E7EB",
          }}
        />

        {/* Two-Column Content Flow */}
        <View style={{ flexDirection: "row", flex: 1 }}>
          {/* Left Sidebar Column */}
          <View
            style={{
              width: `${sidebarPercent}%`,
              paddingTop: sidebarPad,
              paddingBottom: sidebarPad,
              paddingHorizontal: sidebarPad,
            }}
          >
            {/* Portrait or Initials Badge */}
            <View wrap={false}>
              {hasPhoto && personalInfo.photo ? (
                // eslint-disable-next-line jsx-a11y/alt-text
                <Image
                  src={personalInfo.photo.dataUrl}
                  style={{
                    width: 62,
                    height: 62,
                    borderRadius: photoRadius,
                    objectFit: "cover",
                    marginBottom: 10,
                  }}
                />
              ) : (
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 8,
                    backgroundColor: colors.primary,
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 10,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: tokens.headingFont,
                      fontSize: 13,
                      fontWeight: 700,
                      color: "#FFFFFF",
                    }}
                  >
                    {getInitials(personalInfo.fullName)}
                  </Text>
                </View>
              )}

              {personalInfo.fullName ? (
                <Text
                  style={{
                    fontFamily: tokens.headingFont,
                    fontSize: tokens.nameSizePt - 2,
                    fontWeight: tokens.headingWeight,
                    color: colors.heading,
                    lineHeight: 1.18,
                  }}
                >
                  {personalInfo.fullName}
                </Text>
              ) : null}

              {personalInfo.headline ? (
                <Text
                  style={{
                    marginTop: 3,
                    fontSize: Math.max(8.8, tokens.headlineSizePt - 0.8),
                    fontWeight: 600,
                    color: colors.primary,
                  }}
                >
                  {personalInfo.headline}
                </Text>
              ) : null}
            </View>

            {/* Contact Stack with Vector Icons */}
            {personalInfo.email ||
            personalInfo.phone ||
            locationText ||
            personalInfo.links.length > 0 ? (
              <View
                wrap={false}
                style={{
                  marginTop: 12,
                  paddingTop: 8,
                  borderTopWidth: 0.75,
                  borderTopColor: "#D1D5DB",
                }}
              >
                <Text
                  style={{
                    fontFamily: tokens.headingFont,
                    fontSize: Math.max(8.2, tokens.sectionTitleSizePt - 0.7),
                    fontWeight: tokens.headingWeight,
                    color: colors.primary,
                    letterSpacing: 0.9,
                    textTransform: "uppercase",
                    marginBottom: 6,
                  }}
                >
                  Contact
                </Text>

                {personalInfo.email ? (
                  <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 4.5, marginBottom: 3.5 }}>
                    {layout.showIcons ? (
                      <View style={{ marginTop: 1.5 }}>
                        <PdfMailIcon color={colors.primary} size={9} />
                      </View>
                    ) : null}
                    <Text style={{ flex: 1, fontSize: tokens.metaSizePt, lineHeight: 1.3 }}>
                      {personalInfo.email}
                    </Text>
                  </View>
                ) : null}

                {personalInfo.phone ? (
                  <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 4.5, marginBottom: 3.5 }}>
                    {layout.showIcons ? (
                      <View style={{ marginTop: 1.5 }}>
                        <PdfPhoneIcon color={colors.primary} size={9} />
                      </View>
                    ) : null}
                    <Text style={{ flex: 1, fontSize: tokens.metaSizePt, lineHeight: 1.3 }}>
                      {personalInfo.phone}
                    </Text>
                  </View>
                ) : null}

                {locationText ? (
                  <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 4.5, marginBottom: 3.5 }}>
                    {layout.showIcons ? (
                      <View style={{ marginTop: 1.5 }}>
                        <PdfMapPinIcon color={colors.primary} size={9} />
                      </View>
                    ) : null}
                    <Text style={{ flex: 1, fontSize: tokens.metaSizePt, lineHeight: 1.3 }}>
                      {locationText}
                    </Text>
                  </View>
                ) : null}

                {personalInfo.links.map((link) => (
                  <View
                    key={link.id}
                    style={{ flexDirection: "row", alignItems: "flex-start", gap: 4.5, marginBottom: 3.5 }}
                  >
                    {layout.showIcons ? (
                      <View style={{ marginTop: 1.5 }}>
                        <PdfGlobeIcon color={colors.primary} size={9} />
                      </View>
                    ) : null}
                    <Link
                      src={link.href}
                      style={{
                        flex: 1,
                        fontSize: tokens.metaSizePt,
                        color: colors.primary,
                        textDecoration: "underline",
                        lineHeight: 1.3,
                      }}
                    >
                      {link.displayText}
                    </Link>
                  </View>
                ))}

                {personalInfo.optionalDetails.map((detail) => (
                  <Text
                    key={detail.label}
                    style={{
                      fontSize: Math.max(8, tokens.metaSizePt - 0.5),
                      color: colors.muted,
                      marginTop: 2,
                    }}
                  >
                    {`${detail.label}: ${detail.value}`}
                  </Text>
                ))}
              </View>
            ) : null}

            {/* Sidebar Sections */}
            <View style={{ marginTop: 10 }}>
              {sidebarSections.map((section, idx) => (
                <PdfSectionBlock
                  key={section.key}
                  section={section}
                  customization={customization}
                  tokens={tokens}
                  variant="creative-sidebar"
                  isFirst={idx === 0}
                />
              ))}
            </View>
          </View>

          {/* Right Main Narrative Column */}
          <View
            style={{
              width: `${mainPercent}%`,
              paddingTop: mainPad,
              paddingBottom: mainPad,
              paddingHorizontal: mainPad,
            }}
          >
            {mainSections.map((section, idx) => (
              <PdfSectionBlock
                key={section.key}
                section={section}
                customization={customization}
                tokens={tokens}
                variant="creative-main"
                isFirst={idx === 0}
              />
            ))}
          </View>
        </View>
      </Page>
    </Document>
  );
}