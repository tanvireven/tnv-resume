import { Document, Image, Link, Page, Text, View } from "@react-pdf/renderer";
import type { NormalizedCVViewModel } from "@/features/cv/types/cv";
import { PdfSectionBlock } from "@/lib/pdf/pdf-section-renderers";
import { isPdfSupportedPhotoUrl, resolvePdfTokens } from "@/lib/pdf/pdf-tokens";

interface TechPdfDocumentProps {
  viewModel: NormalizedCVViewModel;
}

export function TechPdfDocument({ viewModel }: TechPdfDocumentProps) {
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;
  const tokens = resolvePdfTokens(customization);

  const isCentered = layout.headerAlignment === "center";
  const hasPhoto =
    personalInfo.photo !== null && isPdfSupportedPhotoUrl(personalInfo.photo.dataUrl);
  const photoRadius =
    personalInfo.photo?.shape === "circle"
      ? 26
      : personalInfo.photo?.shape === "rounded"
        ? 6
        : 0;

  const primaryRepoLink =
    personalInfo.links.find((l) => l.kind === "github") ??
    personalInfo.links.find((l) => l.kind === "portfolio") ??
    personalInfo.links[0] ??
    null;
  const secondaryLinks = personalInfo.links.filter((l) => l.id !== primaryRepoLink?.id);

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
            alignItems: isCentered ? "center" : "flex-start",
            gap: 10,
            paddingBottom: 11,
            borderBottomWidth: layout.showDividers ? 0.75 : 0,
            borderBottomColor: "#E2E8F0",
          }}
        >
          <View style={{ flex: 1, alignItems: isCentered ? "center" : "flex-start" }}>
            <View
              style={{
                flexDirection: isCentered ? "column" : "row",
                justifyContent: "space-between",
                alignItems: isCentered ? "center" : "baseline",
                width: "100%",
                gap: 6,
              }}
            >
              {personalInfo.fullName ? (
                <Text
                  style={{
                    fontFamily: tokens.headingFont,
                    fontSize: tokens.nameSizePt,
                    fontWeight: tokens.headingWeight,
                    color: colors.heading,
                  }}
                >
                  {personalInfo.fullName}
                </Text>
              ) : null}

              {primaryRepoLink ? (
                <Link
                  src={primaryRepoLink.href}
                  style={{
                    backgroundColor: colors.primary,
                    color: "#FFFFFF",
                    fontFamily: tokens.monoFont,
                    fontSize: Math.max(7.6, tokens.metaSizePt - 1),
                    paddingVertical: 2.5,
                    paddingHorizontal: 6,
                    borderRadius: 3,
                    textDecoration: "none",
                  }}
                >
                  {primaryRepoLink.displayText}
                </Link>
              ) : null}
            </View>

            {personalInfo.headline ? (
              <Text
                style={{
                  marginTop: 2.5,
                  fontSize: tokens.headlineSizePt,
                  fontWeight: 600,
                  color: colors.primary,
                }}
              >
                {personalInfo.headline}
              </Text>
            ) : null}

            {contactItems.length > 0 ? (
              <Text
                style={{
                  marginTop: 5,
                  fontFamily: tokens.monoFont,
                  fontSize: Math.max(7.8, tokens.metaSizePt - 0.8),
                  color: colors.muted,
                }}
              >
                {contactItems.join("  |  ")}
              </Text>
            ) : null}

            {secondaryLinks.length > 0 ? (
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  justifyContent: isCentered ? "center" : "flex-start",
                  gap: 8,
                  marginTop: 2.5,
                }}
              >
                {secondaryLinks.map((link) => (
                  <Link
                    key={link.id}
                    src={link.href}
                    style={{
                      fontFamily: tokens.monoFont,
                      fontSize: Math.max(7.8, tokens.metaSizePt - 0.8),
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
                  fontFamily: tokens.monoFont,
                  fontSize: Math.max(7.6, tokens.metaSizePt - 1),
                  color: colors.muted,
                }}
              >
                {personalInfo.optionalDetails
                  .map((d) => `${d.label}: ${d.value}`)
                  .join("  |  ")}
              </Text>
            ) : null}
          </View>

          {hasPhoto && personalInfo.photo ? (
            // eslint-disable-next-line jsx-a11y/alt-text
            <Image
              src={personalInfo.photo.dataUrl}
              style={{
                width: 52,
                height: 52,
                borderRadius: photoRadius,
                objectFit: "cover",
              }}
            />
          ) : null}
        </View>

        <View style={{ marginTop: 13 }}>
          {sections.map((section, idx) => (
            <PdfSectionBlock
              key={section.key}
              section={section}
              customization={customization}
              tokens={tokens}
              variant="tech"
              isFirst={idx === 0}
            />
          ))}
        </View>
      </Page>
    </Document>
  );
}