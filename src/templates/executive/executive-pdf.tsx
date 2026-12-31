import { Document, Link, Page, Text, View } from "@react-pdf/renderer";
import type { NormalizedCVViewModel } from "@/features/cv/types/cv";
import { PdfSectionBlock } from "@/lib/pdf/pdf-section-renderers";
import { resolvePdfTokens } from "@/lib/pdf/pdf-tokens";

interface ExecutivePdfDocumentProps {
  viewModel: NormalizedCVViewModel;
}

export function ExecutivePdfDocument({ viewModel }: ExecutivePdfDocumentProps) {
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;
  const tokens = resolvePdfTokens(customization);

  const isCentered = layout.headerAlignment === "center";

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
          paddingTop: tokens.pagePaddingPt,
          paddingBottom: tokens.pagePaddingPt,
          paddingHorizontal: tokens.pagePaddingPt,
        }}
      >
        {/* Fixed Top Prestige Bar on Page 1+ */}
        <View
          fixed
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 5,
            backgroundColor: colors.primary,
          }}
        />

        {/* Executive Split Header */}
        <View
          wrap={false}
          style={{
            flexDirection: isCentered ? "column" : "row",
            justifyContent: "space-between",
            alignItems: isCentered ? "center" : "flex-end",
            gap: 14,
            paddingBottom: 12,
            borderBottomWidth: layout.showDividers ? 1.25 : 0,
            borderBottomColor: colors.primary,
          }}
        >
          <View style={{ flex: 1, alignItems: isCentered ? "center" : "flex-start" }}>
            {personalInfo.fullName ? (
              <Text
                style={{
                  fontFamily: tokens.headingFont,
                  fontSize: tokens.nameSizePt + 2,
                  fontWeight: tokens.headingWeight,
                  color: colors.heading,
                  textAlign: isCentered ? "center" : "left",
                }}
              >
                {personalInfo.fullName}
              </Text>
            ) : null}

            {personalInfo.headline ? (
              <Text
                style={{
                  marginTop: 2.5,
                  fontSize: tokens.metaSizePt + 0.5,
                  fontWeight: 600,
                  color: colors.primary,
                  letterSpacing: 0.9,
                  textTransform: "uppercase",
                  textAlign: isCentered ? "center" : "left",
                }}
              >
                {personalInfo.headline}
              </Text>
            ) : null}
          </View>

          <View
            style={{
              maxWidth: isCentered ? "100%" : "46%",
              alignItems: isCentered ? "center" : "flex-end",
            }}
          >
            {personalInfo.email ? (
              <Text style={{ fontSize: tokens.metaSizePt, color: colors.muted }}>
                {personalInfo.email}
              </Text>
            ) : null}
            {personalInfo.phone ? (
              <Text style={{ fontSize: tokens.metaSizePt, color: colors.muted }}>
                {personalInfo.phone}
              </Text>
            ) : null}
            {personalInfo.addressLine || personalInfo.locationLine ? (
              <Text style={{ fontSize: tokens.metaSizePt, color: colors.muted }}>
                {personalInfo.addressLine || personalInfo.locationLine}
              </Text>
            ) : null}
            {personalInfo.links.length > 0 ? (
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  justifyContent: isCentered ? "center" : "flex-end",
                  gap: 6,
                  marginTop: 2,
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
                  marginTop: 2,
                  fontSize: Math.max(8, tokens.metaSizePt - 0.5),
                  color: colors.muted,
                }}
              >
                {personalInfo.optionalDetails
                  .map((d) => `${d.label}: ${d.value}`)
                  .join(" · ")}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={{ marginTop: 14 }}>
          {sections.map((section, idx) => (
            <PdfSectionBlock
              key={section.key}
              section={section}
              customization={customization}
              tokens={tokens}
              variant="executive"
              isFirst={idx === 0}
            />
          ))}
        </View>
      </Page>
    </Document>
  );
}