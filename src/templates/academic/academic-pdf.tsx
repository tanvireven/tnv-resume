import { Document, Link, Page, Text, View } from "@react-pdf/renderer";
import type { NormalizedCVViewModel } from "@/features/cv/types/cv";
import { PdfSectionBlock } from "@/lib/pdf/pdf-section-renderers";
import { resolvePdfTokens } from "@/lib/pdf/pdf-tokens";

interface AcademicPdfDocumentProps {
  viewModel: NormalizedCVViewModel;
}

export function AcademicPdfDocument({ viewModel }: AcademicPdfDocumentProps) {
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
      title={personalInfo.fullName ? `${personalInfo.fullName} — Curriculum Vitae` : "TNV Resume CV"}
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
          paddingHorizontal: tokens.pagePaddingPt,
          paddingBottom: tokens.pagePaddingPt + 14,
        }}
      >
        <View
          wrap={false}
          style={{
            alignItems: isCentered ? "center" : "flex-start",
            paddingBottom: 11,
            borderBottomWidth: layout.showDividers ? 1.25 : 0,
            borderBottomColor: colors.heading,
          }}
        >
          <Text
            style={{
              fontSize: Math.max(7.5, tokens.metaSizePt - 1.2),
              color: colors.muted,
              letterSpacing: 1.8,
              textTransform: "uppercase",
              marginBottom: 3,
            }}
          >
            Curriculum Vitae
          </Text>

          {personalInfo.fullName ? (
            <Text
              style={{
                fontFamily: tokens.headingFont,
                fontSize: tokens.nameSizePt,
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
                marginTop: 2,
                fontSize: tokens.headlineSizePt,
                fontStyle: "italic",
                color: colors.body,
                textAlign: isCentered ? "center" : "left",
              }}
            >
              {personalInfo.headline}
            </Text>
          ) : null}

          {contactParts.length > 0 ? (
            <Text
              style={{
                marginTop: 5,
                fontSize: tokens.metaSizePt,
                color: colors.muted,
                textAlign: isCentered ? "center" : "left",
              }}
            >
              {contactParts.join("  ·  ")}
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
                marginTop: 3,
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

        <View style={{ marginTop: 14 }}>
          {sections.map((section, idx) => (
            <PdfSectionBlock
              key={section.key}
              section={section}
              customization={customization}
              tokens={tokens}
              variant="academic"
              isFirst={idx === 0}
            />
          ))}
        </View>

        {/* Scholarly Running Footer with Page Numbers */}
        <View
          fixed
          style={{
            position: "absolute",
            bottom: 16,
            left: tokens.pagePaddingPt,
            right: tokens.pagePaddingPt,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 8, color: colors.muted }}>
            {personalInfo.fullName ? `${personalInfo.fullName} — CV` : "Curriculum Vitae"}
          </Text>
          <Text
            style={{ fontSize: 8, color: colors.muted }}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}