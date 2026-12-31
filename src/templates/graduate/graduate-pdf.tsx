import { Document, Image, Link, Page, Text, View } from "@react-pdf/renderer";
import type { NormalizedCVViewModel } from "@/features/cv/types/cv";
import { PdfSectionBlock } from "@/lib/pdf/pdf-section-renderers";
import { isPdfSupportedPhotoUrl, resolvePdfTokens } from "@/lib/pdf/pdf-tokens";

interface GraduatePdfDocumentProps {
  viewModel: NormalizedCVViewModel;
}

export function GraduatePdfDocument({ viewModel }: GraduatePdfDocumentProps) {
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;
  const tokens = resolvePdfTokens(customization);

  const isCentered = layout.headerAlignment === "center";
  const hasPhoto =
    personalInfo.photo !== null && isPdfSupportedPhotoUrl(personalInfo.photo.dataUrl);
  const photoRadius =
    personalInfo.photo?.shape === "circle"
      ? 28
      : personalInfo.photo?.shape === "rounded"
        ? 8
        : 0;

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
          padding: tokens.pagePaddingPt,
        }}
      >
        <View
          wrap={false}
          style={{
            flexDirection: isCentered ? "column" : "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            backgroundColor: colors.sidebar,
            borderLeftWidth: isCentered ? 0 : 3,
            borderTopWidth: isCentered ? 3 : 0,
            borderColor: colors.primary,
            borderRadius: 3,
            paddingVertical: 11,
            paddingHorizontal: 14,
          }}
        >
          <View style={{ flex: 1, alignItems: isCentered ? "center" : "flex-start" }}>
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
                  fontWeight: 600,
                  color: colors.primary,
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
                {contactItems.join("  ·  ")}
              </Text>
            ) : null}

            {personalInfo.links.length > 0 ? (
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  justifyContent: isCentered ? "center" : "flex-start",
                  gap: 6,
                  marginTop: 4,
                }}
              >
                {personalInfo.links.map((link) => (
                  <Link
                    key={link.id}
                    src={link.href}
                    style={{
                      backgroundColor: "#FFFFFF",
                      borderWidth: 0.6,
                      borderColor: "#CBD5E1",
                      borderRadius: 10,
                      paddingVertical: 1.5,
                      paddingHorizontal: 6,
                      fontSize: Math.max(7.8, tokens.metaSizePt - 0.8),
                      color: colors.primary,
                      textDecoration: "none",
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

          {hasPhoto && personalInfo.photo ? (
            // eslint-disable-next-line jsx-a11y/alt-text
            <Image
              src={personalInfo.photo.dataUrl}
              style={{
                width: 56,
                height: 56,
                borderRadius: photoRadius,
                objectFit: "cover",
              }}
            />
          ) : null}
        </View>

        <View style={{ marginTop: 14 }}>
          {sections.map((section, idx) => (
            <PdfSectionBlock
              key={section.key}
              section={section}
              customization={customization}
              tokens={tokens}
              variant="graduate"
              isFirst={idx === 0}
            />
          ))}
        </View>
      </Page>
    </Document>
  );
}