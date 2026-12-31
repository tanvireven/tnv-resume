import { Document, Link, Page, Text, View } from "@react-pdf/renderer";
import type { NormalizedCVViewModel } from "@/features/cv/types/cv";
import { PdfSectionBlock } from "@/lib/pdf/pdf-section-renderers";
import { resolvePdfTokens } from "@/lib/pdf/pdf-tokens";

interface MinimalPdfDocumentProps {
  viewModel: NormalizedCVViewModel;
}

export function MinimalPdfDocument({ viewModel }: MinimalPdfDocumentProps) {
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;
  const tokens = resolvePdfTokens(customization);

  const isCentered = layout.headerAlignment === "center";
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
          lineHeight: tokens.lineHeight,
          letterSpacing: tokens.letterSpacingPt,
          padding: tokens.pagePaddingPt + 4,
        }}
      >
        <View
          wrap={false}
          style={{
            alignItems: isCentered ? "center" : "flex-start",
            paddingBottom: 12,
          }}
        >
          {personalInfo.fullName ? (
            <Text
              style={{
                fontFamily: tokens.headingFont,
                fontSize: tokens.nameSizePt,
                fontWeight: 600,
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
                marginTop: 2,
                fontSize: tokens.headlineSizePt,
                color: colors.muted,
                textAlign: isCentered ? "center" : "left",
              }}
            >
              {personalInfo.headline}
            </Text>
          ) : null}

          {contactItems.length > 0 ? (
            <Text
              style={{
                marginTop: 5,
                fontSize: tokens.metaSizePt,
                color: colors.muted,
                textAlign: isCentered ? "center" : "left",
              }}
            >
              {contactItems.join("  /  ")}
            </Text>
          ) : null}

          {personalInfo.links.length > 0 ? (
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: isCentered ? "center" : "flex-start",
                gap: 8,
                marginTop: 2.5,
              }}
            >
              {personalInfo.links.map((link) => (
                <Link
                  key={link.id}
                  src={link.href}
                  style={{
                    fontSize: tokens.metaSizePt,
                    color: colors.heading,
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
                marginTop: 3,
                fontSize: Math.max(8, tokens.metaSizePt - 0.5),
                color: colors.muted,
              }}
            >
              {personalInfo.optionalDetails
                .map((d) => `${d.label}: ${d.value}`)
                .join("  /  ")}
            </Text>
          ) : null}
        </View>

        <View>
          {sections.map((section, idx) => (
            <PdfSectionBlock
              key={section.key}
              section={section}
              customization={customization}
              tokens={tokens}
              variant="minimal"
              isFirst={idx === 0}
            />
          ))}
        </View>
      </Page>
    </Document>
  );
}