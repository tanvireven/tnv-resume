import { Document, Link, Page, Text, View } from "@react-pdf/renderer";
import type { NormalizedCVViewModel } from "@/features/cv/types/cv";
import { PdfSectionBlock } from "@/lib/pdf/pdf-section-renderers";
import { resolvePdfTokens } from "@/lib/pdf/pdf-tokens";

interface CompactPdfDocumentProps {
  viewModel: NormalizedCVViewModel;
}

export function CompactPdfDocument({ viewModel }: CompactPdfDocumentProps) {
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;
  const tokens = resolvePdfTokens(customization);

  const isCentered = layout.headerAlignment === "center";
  const compactPad = Math.max(24, tokens.pagePaddingPt - 6);
  const contactItems = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.addressLine || personalInfo.locationLine,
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
          lineHeight: Math.min(tokens.lineHeight, 1.38),
          letterSpacing: tokens.letterSpacingPt,
          padding: compactPad,
        }}
      >
        <View
          wrap={false}
          style={{
            flexDirection: isCentered ? "column" : "row",
            justifyContent: "space-between",
            alignItems: isCentered ? "center" : "flex-end",
            gap: 8,
            paddingBottom: 7,
            borderBottomWidth: layout.showDividers ? 1.25 : 0,
            borderBottomColor: colors.primary,
          }}
        >
          <View style={{ flex: 1, alignItems: isCentered ? "center" : "flex-start" }}>
            {personalInfo.fullName ? (
              <Text
                style={{
                  fontFamily: tokens.headingFont,
                  fontSize: Math.max(16, tokens.nameSizePt - 2),
                  fontWeight: tokens.headingWeight,
                  color: colors.heading,
                }}
              >
                {personalInfo.fullName}
              </Text>
            ) : null}

            {personalInfo.headline ? (
              <Text
                style={{
                  marginTop: 1,
                  fontSize: tokens.bodySizePt,
                  fontWeight: 600,
                  color: colors.primary,
                }}
              >
                {personalInfo.headline}
              </Text>
            ) : null}

            {personalInfo.optionalDetails.length > 0 ? (
              <Text
                style={{
                  marginTop: 1.5,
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

          <View style={{ alignItems: isCentered ? "center" : "flex-end" }}>
            {contactItems.length > 0 ? (
              <Text
                style={{
                  fontSize: Math.max(8.2, tokens.metaSizePt - 0.2),
                  color: colors.muted,
                  textAlign: isCentered ? "center" : "right",
                }}
              >
                {contactItems.join(" · ")}
              </Text>
            ) : null}

            {personalInfo.links.length > 0 ? (
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  justifyContent: isCentered ? "center" : "flex-end",
                  gap: 6,
                  marginTop: 1.5,
                }}
              >
                {personalInfo.links.map((link) => (
                  <Link
                    key={link.id}
                    src={link.href}
                    style={{
                      fontSize: Math.max(8.2, tokens.metaSizePt - 0.2),
                      color: colors.primary,
                      textDecoration: "underline",
                    }}
                  >
                    {link.displayText}
                  </Link>
                ))}
              </View>
            ) : null}
          </View>
        </View>

        <View style={{ marginTop: 10 }}>
          {sections.map((section, idx) => (
            <PdfSectionBlock
              key={section.key}
              section={section}
              customization={customization}
              tokens={tokens}
              variant="compact"
              isFirst={idx === 0}
            />
          ))}
        </View>
      </Page>
    </Document>
  );
}