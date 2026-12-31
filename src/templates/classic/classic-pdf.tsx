import { Document, Link, Page, Text, View } from "@react-pdf/renderer";
import type { NormalizedCVViewModel } from "@/features/cv/types/cv";
import { PdfSectionBlock } from "@/lib/pdf/pdf-section-renderers";
import { resolvePdfTokens } from "@/lib/pdf/pdf-tokens";

interface ClassicPdfDocumentProps {
  viewModel: NormalizedCVViewModel;
}

export function ClassicPdfDocument({ viewModel }: ClassicPdfDocumentProps) {
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;
  const tokens = resolvePdfTokens(customization);

  const isCentered = layout.headerAlignment === "center";
  const contactParts = [
    personalInfo.addressLine || personalInfo.locationLine,
    personalInfo.email,
    personalInfo.phone,
  ].filter(Boolean);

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
        {/* Classic Editorial Header */}
        <View
          wrap={false}
          style={{
            alignItems: isCentered ? "center" : "flex-start",
            paddingBottom: 12,
            borderBottomWidth: layout.showDividers ? 1.5 : 0,
            borderBottomColor: colors.primary,
          }}
        >
          {personalInfo.fullName ? (
            <Text
              style={{
                fontFamily: tokens.headingFont,
                fontSize: tokens.nameSizePt,
                fontWeight: tokens.headingWeight,
                color: colors.heading,
                lineHeight: 1.22,
                textAlign: isCentered ? "center" : "left",
              }}
            >
              {personalInfo.fullName}
            </Text>
          ) : null}

          {personalInfo.headline ? (
            <Text
              style={{
                marginTop: 5,
                fontSize: tokens.headlineSizePt,
                fontWeight: 500,
                color: colors.primary,
                lineHeight: 1.3,
                textAlign: isCentered ? "center" : "left",
              }}
            >
              {personalInfo.headline}
            </Text>
          ) : null}

          {contactParts.length > 0 ? (
            <Text
              style={{
                marginTop: 6,
                fontSize: tokens.metaSizePt,
                color: colors.muted,
                lineHeight: 1.35,
                textAlign: isCentered ? "center" : "left",
              }}
            >
              {contactParts.join("  |  ")}
            </Text>
          ) : null}

          {personalInfo.links.length > 0 ? (
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: isCentered ? "center" : "flex-start",
                gap: 8,
                marginTop: 4,
              }}
            >
              {personalInfo.links.map((link) => (
                <Link
                  key={link.id}
                  src={link.href}
                  style={{
                    fontSize: tokens.metaSizePt,
                    color: colors.primary,
                    textDecoration: "underline",
                    lineHeight: 1.3,
                  }}
                >
                  {link.displayText}
                </Link>
              ))}
            </View>
          ) : null}

          {personalInfo.optionalDetails.length > 0 ? (
            <Text
              style={{
                marginTop: 4,
                fontSize: Math.max(8, tokens.metaSizePt - 0.5),
                color: colors.muted,
                lineHeight: 1.3,
                textAlign: isCentered ? "center" : "left",
              }}
            >
              {personalInfo.optionalDetails
                .map((detail) => `${detail.label}: ${detail.value}`)
                .join("  ·  ")}
            </Text>
          ) : null}
        </View>

        {/* Secondary Classic Hairline */}
        {layout.showDividers ? (
          <View
            style={{
              marginTop: 1.5,
              height: 0.5,
              backgroundColor: colors.primary,
              opacity: 0.4,
            }}
          />
        ) : null}

        {/* Sections */}
        {sections.length > 0 ? (
          <View style={{ marginTop: 14 }}>
            {sections.map((section, idx) => (
              <PdfSectionBlock
                key={section.key}
                section={section}
                customization={customization}
                tokens={tokens}
                variant="classic"
                isFirst={idx === 0}
              />
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  );
}