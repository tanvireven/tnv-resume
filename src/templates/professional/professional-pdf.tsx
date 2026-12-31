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

interface ProfessionalPdfDocumentProps {
  viewModel: NormalizedCVViewModel;
}

export function ProfessionalPdfDocument({ viewModel }: ProfessionalPdfDocumentProps) {
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;
  const tokens = resolvePdfTokens(customization);

  const isCentered = layout.headerAlignment === "center";
  const hasPhoto =
    personalInfo.photo !== null && isPdfSupportedPhotoUrl(personalInfo.photo.dataUrl);
  const photoRadius =
    personalInfo.photo?.shape === "circle"
      ? 29
      : personalInfo.photo?.shape === "rounded"
        ? 8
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
          paddingBottom: tokens.pagePaddingPt,
        }}
      >
        {/* Full-Bleed Corporate Banner Header */}
        <View
          wrap={false}
          style={{
            flexDirection: isCentered ? "column" : "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 14,
            backgroundColor: colors.sidebar,
            borderBottomWidth: 2,
            borderBottomColor: colors.primary,
            paddingVertical: Math.max(18, tokens.pagePaddingPt - 10),
            paddingHorizontal: tokens.pagePaddingPt,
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
                  textAlign: isCentered ? "center" : "left",
                }}
              >
                {personalInfo.headline}
              </Text>
            ) : null}

            {hasContactBar ? (
              <View
                style={{
                  marginTop: 8,
                  flexDirection: "row",
                  flexWrap: "wrap",
                  justifyContent: isCentered ? "center" : "flex-start",
                  alignItems: "center",
                  columnGap: 12,
                  rowGap: 4,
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
                        textDecoration: "underline",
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
                  marginTop: 4,
                  fontSize: Math.max(8, tokens.metaSizePt - 0.5),
                  color: colors.muted,
                }}
              >
                {personalInfo.optionalDetails
                  .map((d) => `${d.label}: ${d.value}`)
                  .join("  ·  ")}
              </Text>
            ) : null}
          </View>

          {hasPhoto && personalInfo.photo ? (
            // eslint-disable-next-line jsx-a11y/alt-text
            <Image
              src={personalInfo.photo.dataUrl}
              style={{
                width: 58,
                height: 58,
                borderRadius: photoRadius,
                objectFit: "cover",
              }}
            />
          ) : null}
        </View>

        {sections.length > 0 ? (
          <View
            style={{
              paddingTop: 16,
              paddingHorizontal: tokens.pagePaddingPt,
            }}
          >
            {sections.map((section, idx) => (
              <PdfSectionBlock
                key={section.key}
                section={section}
                customization={customization}
                tokens={tokens}
                variant="professional"
                isFirst={idx === 0}
              />
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  );
}