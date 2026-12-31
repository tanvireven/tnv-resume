import { Document, Image, Link, Page, Text, View } from "@react-pdf/renderer";
import type { NormalizedCVViewModel } from "@/features/cv/types/cv";
import {
  PdfGlobeIcon,
  PdfMailIcon,
  PdfMapPinIcon,
  PdfPhoneIcon,
} from "@/lib/pdf/pdf-icons";
import { PdfSectionBlock } from "@/lib/pdf/pdf-section-renderers";
import { isPdfSupportedPhotoUrl, resolvePdfTokens } from "@/lib/pdf/pdf-tokens";

interface ModernPdfDocumentProps {
  viewModel: NormalizedCVViewModel;
}

export function ModernPdfDocument({ viewModel }: ModernPdfDocumentProps) {
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;
  const tokens = resolvePdfTokens(customization);

  const isCentered = layout.headerAlignment === "center";
  const hasPhoto =
    personalInfo.photo !== null && isPdfSupportedPhotoUrl(personalInfo.photo.dataUrl);
  const photoRadius =
    personalInfo.photo?.shape === "circle"
      ? 30
      : personalInfo.photo?.shape === "rounded"
        ? 9
        : 0;

  const locationText = personalInfo.addressLine || personalInfo.locationLine;
  const hasContactBar =
    Boolean(personalInfo.email) ||
    Boolean(personalInfo.phone) ||
    Boolean(locationText) ||
    personalInfo.links.length > 0;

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
          padding: tokens.pagePaddingPt,
        }}
      >
        {/* Modern Contemporary Header (1:1 parity with Modern HTML Preview) */}
        <View
          wrap={false}
          style={{
            flexDirection: isCentered ? "column" : "row",
            justifyContent: "space-between",
            alignItems: isCentered ? "center" : "flex-start",
            gap: 16,
            paddingBottom: 14,
            borderBottomWidth: layout.showDividers ? 0.75 : 0,
            borderBottomColor: "#E5E7EB",
          }}
        >
          <View style={{ flex: 1, alignItems: isCentered ? "center" : "flex-start" }}>
            {personalInfo.fullName ? (
              <Text
                style={{
                  fontFamily: tokens.headingFont,
                  fontSize: tokens.nameSizePt + 0.5,
                  fontWeight: tokens.headingWeight,
                  color: colors.heading,
                  lineHeight: 1.15,
                  textAlign: isCentered ? "center" : "left",
                }}
              >
                {personalInfo.fullName}
              </Text>
            ) : null}

            {personalInfo.headline ? (
              <Text
                style={{
                  marginTop: 3,
                  fontSize: tokens.headlineSizePt,
                  fontWeight: 600,
                  color: colors.primary,
                  lineHeight: 1.25,
                  textAlign: isCentered ? "center" : "left",
                }}
              >
                {personalInfo.headline}
              </Text>
            ) : null}

            {hasContactBar ? (
              <View
                style={{
                  marginTop: 9,
                  flexDirection: "row",
                  flexWrap: "wrap",
                  justifyContent: isCentered ? "center" : "flex-start",
                  alignItems: "center",
                  columnGap: 12,
                  rowGap: 4.5,
                }}
              >
                {personalInfo.email ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    {layout.showIcons ? <PdfMailIcon color={colors.primary} size={9.5} /> : null}
                    <Text style={{ fontSize: tokens.metaSizePt, color: colors.muted, lineHeight: 1.3 }}>
                      {personalInfo.email}
                    </Text>
                  </View>
                ) : null}

                {personalInfo.phone ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    {layout.showIcons ? <PdfPhoneIcon color={colors.primary} size={9.5} /> : null}
                    <Text style={{ fontSize: tokens.metaSizePt, color: colors.muted, lineHeight: 1.3 }}>
                      {personalInfo.phone}
                    </Text>
                  </View>
                ) : null}

                {locationText ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    {layout.showIcons ? <PdfMapPinIcon color={colors.primary} size={9.5} /> : null}
                    <Text style={{ fontSize: tokens.metaSizePt, color: colors.muted, lineHeight: 1.3 }}>
                      {locationText}
                    </Text>
                  </View>
                ) : null}

                {personalInfo.links.map((link) => (
                  <View key={link.id} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    {layout.showIcons ? <PdfGlobeIcon color={colors.primary} size={9.5} /> : null}
                    <Link
                      src={link.href}
                      style={{
                        fontSize: tokens.metaSizePt,
                        fontWeight: 500,
                        color: colors.primary,
                        textDecoration: "none",
                        lineHeight: 1.3,
                      }}
                    >
                      {link.displayText}
                    </Link>
                  </View>
                ))}
              </View>
            ) : null}

            {personalInfo.optionalDetails.length > 0 ? (
              <Text
                style={{
                  marginTop: 5,
                  fontSize: Math.max(8, tokens.metaSizePt - 0.5),
                  color: colors.muted,
                }}
              >
                {personalInfo.optionalDetails
                  .map((detail) => `${detail.label}: ${detail.value}`)
                  .join("  ·  ")}
              </Text>
            ) : null}
          </View>

          {hasPhoto && personalInfo.photo ? (
            // eslint-disable-next-line jsx-a11y/alt-text
            <Image
              src={personalInfo.photo.dataUrl}
              style={{
                width: 60,
                height: 60,
                borderRadius: photoRadius,
                objectFit: "cover",
              }}
            />
          ) : null}
        </View>

        {/* Sections */}
        {sections.length > 0 ? (
          <View style={{ marginTop: 16 }}>
            {sections.map((section, idx) => (
              <PdfSectionBlock
                key={section.key}
                section={section}
                customization={customization}
                tokens={tokens}
                variant="modern"
                isFirst={idx === 0}
              />
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  );
}