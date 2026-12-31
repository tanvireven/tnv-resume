import { Link, StyleSheet, Text, View } from "@react-pdf/renderer";
import type {
  CVCustomization,
  NormalizedSection,
  SkillProficiency,
} from "@/features/cv/types/cv";
import type { ResolvedPdfTokens } from "@/lib/pdf/pdf-tokens";

export type PdfSectionVariant =
  | "classic"
  | "modern"
  | "minimal"
  | "executive"
  | "tech"
  | "creative-main"
  | "creative-sidebar"
  | "academic"
  | "graduate"
  | "professional"
  | "compact";

interface PdfSectionBlockProps {
  section: NormalizedSection;
  customization: CVCustomization;
  tokens: ResolvedPdfTokens;
  variant: PdfSectionVariant;
  isFirst?: boolean;
}

const PROFICIENCY_LABELS: Record<SkillProficiency, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  expert: "Expert",
};

const baseStyles = StyleSheet.create({
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: 8,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 2.2,
  },
  bulletGlyph: {
    width: 10,
    flexShrink: 0,
  },
  bulletText: {
    flex: 1,
  },
  linkRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 2,
  },
  tagWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginTop: 3,
  },
  twoColWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 5,
  },
});

function PdfBulletList({
  bullets,
  tokens,
  accentColor,
}: {
  bullets: readonly string[];
  tokens: ResolvedPdfTokens;
  accentColor: string;
}) {
  if (bullets.length === 0) return null;
  return (
    <View style={{ marginTop: 2 }}>
      {bullets.map((line, idx) => (
        <View key={idx} style={baseStyles.bulletRow} wrap={false}>
          <Text style={[baseStyles.bulletGlyph, { color: accentColor }]}>{tokens.bulletGlyph}</Text>
          <Text style={baseStyles.bulletText}>{line}</Text>
        </View>
      ))}
    </View>
  );
}

function PdfSectionHeading({
  title,
  customization,
  tokens,
  variant,
}: {
  title: string;
  customization: CVCustomization;
  tokens: ResolvedPdfTokens;
  variant: PdfSectionVariant;
}) {
  const { colors, layout } = customization;

  if (variant === "minimal") {
    return (
      <View
        minPresenceAhead={48}
        style={{
          marginBottom: 5,
          paddingTop: layout.showDividers ? 6 : 0,
          borderTopWidth: layout.showDividers ? 0.6 : 0,
          borderTopColor: "#E5E7EB",
        }}
      >
        <Text
          style={{
            fontFamily: tokens.headingFont,
            fontSize: Math.max(8.2, tokens.sectionTitleSizePt - 0.5),
            fontWeight: 600,
            color: colors.muted,
            letterSpacing: 1.5,
            textTransform: "uppercase",
          }}
        >
          {title}
        </Text>
      </View>
    );
  }

  if (variant === "tech") {
    return (
      <View
        minPresenceAhead={48}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          marginBottom: 6,
        }}
      >
        <Text
          style={{
            fontFamily: tokens.monoFont,
            fontSize: tokens.sectionTitleSizePt,
            fontWeight: 700,
            color: colors.primary,
            letterSpacing: 0.6,
            textTransform: "uppercase",
          }}
        >
          {`// ${title}`}
        </Text>
        {layout.showDividers ? (
          <View style={{ flex: 1, height: 0.75, backgroundColor: "#E2E8F0" }} />
        ) : null}
      </View>
    );
  }

  if (variant === "executive") {
    return (
      <View
        minPresenceAhead={48}
        style={{
          marginBottom: 6,
          paddingBottom: layout.showDividers ? 3 : 0,
          borderBottomWidth: layout.showDividers ? 1 : 0,
          borderBottomColor: colors.primary,
        }}
      >
        <Text
          style={{
            fontFamily: tokens.headingFont,
            fontSize: tokens.sectionTitleSizePt + 0.5,
            fontWeight: tokens.headingWeight,
            color: colors.heading,
            letterSpacing: 1.2,
            textTransform: "uppercase",
          }}
        >
          {title}
        </Text>
      </View>
    );
  }

  if (variant === "academic" || variant === "classic") {
    return (
      <View
        minPresenceAhead={48}
        style={{
          marginBottom: 6,
          paddingBottom: layout.showDividers ? 3 : 0,
          borderBottomWidth: layout.showDividers ? 0.75 : 0,
          borderBottomColor: variant === "academic" ? colors.heading : "#D1D5DB",
        }}
      >
        <Text
          style={{
            fontFamily: tokens.headingFont,
            fontSize: tokens.sectionTitleSizePt,
            fontWeight: tokens.headingWeight,
            color: variant === "academic" ? colors.heading : colors.primary,
            letterSpacing: 1.1,
            textTransform: "uppercase",
          }}
        >
          {title}
        </Text>
      </View>
    );
  }

  if (variant === "graduate") {
    return (
      <View
        minPresenceAhead={48}
        style={{
          marginBottom: 6,
          paddingBottom: layout.showDividers ? 3 : 0,
          borderBottomWidth: layout.showDividers ? 1.25 : 0,
          borderBottomColor: colors.primary,
        }}
      >
        <Text
          style={{
            fontFamily: tokens.headingFont,
            fontSize: tokens.sectionTitleSizePt,
            fontWeight: 700,
            color: colors.primary,
            letterSpacing: 0.9,
            textTransform: "uppercase",
          }}
        >
          {title}
        </Text>
      </View>
    );
  }

  if (variant === "professional") {
    return (
      <View
        minPresenceAhead={48}
        style={{
          marginBottom: 6,
          paddingVertical: 3,
          paddingHorizontal: 6,
          backgroundColor: colors.sidebar,
          borderLeftWidth: 2.5,
          borderLeftColor: colors.primary,
        }}
      >
        <Text
          style={{
            fontFamily: tokens.headingFont,
            fontSize: tokens.sectionTitleSizePt,
            fontWeight: tokens.headingWeight,
            color: colors.heading,
            letterSpacing: 0.9,
            textTransform: "uppercase",
          }}
        >
          {title}
        </Text>
      </View>
    );
  }

  if (variant === "compact") {
    return (
      <View
        minPresenceAhead={42}
        style={{
          marginBottom: 4,
          paddingBottom: layout.showDividers ? 2 : 0,
          borderBottomWidth: layout.showDividers ? 0.75 : 0,
          borderBottomColor: colors.primary,
        }}
      >
        <Text
          style={{
            fontFamily: tokens.headingFont,
            fontSize: Math.max(8.5, tokens.sectionTitleSizePt - 0.3),
            fontWeight: 700,
            color: colors.primary,
            letterSpacing: 0.8,
            textTransform: "uppercase",
          }}
        >
          {title}
        </Text>
      </View>
    );
  }

  if (variant === "creative-sidebar") {
    return (
      <View
        minPresenceAhead={40}
        style={{
          marginBottom: 5,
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
          }}
        >
          {title}
        </Text>
      </View>
    );
  }

  if (variant === "creative-main") {
    return (
      <View
        minPresenceAhead={48}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          marginBottom: 6,
        }}
      >
        <Text
          style={{
            fontFamily: tokens.headingFont,
            fontSize: tokens.sectionTitleSizePt,
            fontWeight: tokens.headingWeight,
            color: colors.primary,
            letterSpacing: 0.9,
            textTransform: "uppercase",
          }}
        >
          {title}
        </Text>
        {layout.showDividers ? (
          <View style={{ flex: 1, height: 0.75, backgroundColor: colors.primary, opacity: 0.25 }} />
        ) : null}
      </View>
    );
  }

  // Modern section heading with vertical accent bar
  return (
    <View
      minPresenceAhead={48}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginBottom: 6,
      }}
    >
      <View
        style={{
          width: 2.5,
          height: 11,
          borderRadius: 1,
          backgroundColor: colors.primary,
        }}
      />
      <Text
        style={{
          fontFamily: tokens.headingFont,
          fontSize: tokens.sectionTitleSizePt,
          fontWeight: tokens.headingWeight,
          color: colors.heading,
          letterSpacing: 0.8,
          textTransform: "uppercase",
        }}
      >
        {title}
      </Text>
      {layout.showDividers ? (
        <View style={{ flex: 1, height: 0.75, backgroundColor: "#E5E7EB" }} />
      ) : null}
    </View>
  );
}

export function PdfSectionBlock({
  section,
  customization,
  tokens,
  variant,
  isFirst = false,
}: PdfSectionBlockProps) {
  const { colors, layout } = customization;
  const isSidebar = variant === "creative-sidebar";
  const isClassic = variant === "classic";
  const isModern = variant === "modern";
  const isMinimal = variant === "minimal";
  const isExecutive = variant === "executive";
  const isTech = variant === "tech";
  const isCreativeMain = variant === "creative-main";
  const isAcademic = variant === "academic";
  const isGraduate = variant === "graduate";
  const isCompact = variant === "compact";

  const dateColor = isModern || isCreativeMain || isGraduate ? colors.primary : colors.muted;
  const dateFont = isTech ? tokens.monoFont : tokens.bodyFont;
  const bulletColor = isClassic || isMinimal || isAcademic ? colors.body : colors.primary;
  const itemGap = isCompact ? Math.max(5, tokens.itemGapPt - 2) : tokens.itemGapPt;
  const topMargin = isFirst
    ? 0
    : isSidebar
      ? Math.max(10, tokens.sectionGapPt - 3)
      : isCompact
        ? Math.max(9, tokens.sectionGapPt - 3)
        : tokens.sectionGapPt;

  const creativeLeftBorder = isCreativeMain
    ? {
        borderLeftWidth: 1.5,
        borderLeftColor: "#D8D4F2",
        paddingLeft: 8,
      }
    : {};

  return (
    <View style={{ marginTop: topMargin }}>
      <PdfSectionHeading
        title={section.title}
        customization={customization}
        tokens={tokens}
        variant={variant}
      />

      {section.kind === "summary" ? (
        isExecutive ? (
          <View
            wrap={false}
            style={{
              backgroundColor: colors.sidebar,
              borderLeftWidth: 2.5,
              borderLeftColor: colors.primary,
              paddingVertical: 7,
              paddingHorizontal: 10,
            }}
          >
            <Text style={{ color: colors.body }}>{section.content}</Text>
          </View>
        ) : (
          <Text style={{ color: colors.body }}>{section.content}</Text>
        )
      ) : null}

      {section.kind === "experience" ? (
        <View>
          {section.items.map((exp, idx) => (
            <View
              key={exp.id}
              wrap={exp.highlights.length <= 3 ? false : true}
              style={{
                marginTop: idx === 0 ? 0 : itemGap,
                ...creativeLeftBorder,
              }}
            >
              <View style={baseStyles.rowBetween} minPresenceAhead={24}>
                <Text
                  style={{
                    flex: 1,
                    fontSize: tokens.itemTitleSizePt,
                    fontWeight: tokens.headingWeight,
                    color: colors.heading,
                  }}
                >
                  {exp.jobTitle}
                  {(isClassic || isAcademic) && exp.company ? (
                    <Text style={{ fontWeight: 400, fontStyle: "italic", color: colors.body }}>
                      {`, ${exp.company}`}
                    </Text>
                  ) : isTech && exp.company ? (
                    <Text style={{ fontWeight: 400, color: colors.muted }}>
                      {` @ ${exp.company}`}
                    </Text>
                  ) : isMinimal && exp.company ? (
                    <Text style={{ fontWeight: 400, color: colors.muted }}>
                      {` · ${exp.company}`}
                    </Text>
                  ) : null}
                </Text>
                {exp.dateRange ? (
                  <Text
                    style={{
                      fontSize: tokens.metaSizePt,
                      fontFamily: dateFont,
                      fontWeight: 600,
                      color: dateColor,
                    }}
                  >
                    {exp.dateRange}
                  </Text>
                ) : null}
              </View>

              {!isClassic && !isAcademic && !isTech && !isMinimal &&
              (exp.company || exp.employmentType || exp.location) ? (
                <Text style={{ fontSize: tokens.metaSizePt, color: colors.muted, marginTop: 1 }}>
                  {[exp.company, exp.employmentType, exp.location].filter(Boolean).join(" · ")}
                </Text>
              ) : null}

              {(isClassic || isAcademic || isTech || isMinimal) &&
              (exp.employmentType || exp.location) ? (
                <Text style={{ fontSize: tokens.metaSizePt, color: colors.muted, marginTop: 1 }}>
                  {[exp.employmentType, exp.location].filter(Boolean).join(" · ")}
                </Text>
              ) : null}

              {exp.description ? <Text style={{ marginTop: 2.5 }}>{exp.description}</Text> : null}

              <PdfBulletList
                bullets={exp.highlights}
                tokens={tokens}
                accentColor={bulletColor}
              />
            </View>
          ))}
        </View>
      ) : null}

      {section.kind === "education" ? (
        <View>
          {section.items.map((edu, idx) => (
            <View
              key={edu.id}
              wrap={false}
              style={{
                marginTop: idx === 0 ? 0 : itemGap,
                ...creativeLeftBorder,
                ...(isGraduate
                  ? {
                      backgroundColor: colors.sidebar,
                      paddingVertical: 6,
                      paddingHorizontal: 8,
                      borderRadius: 3,
                    }
                  : {}),
              }}
            >
              <View style={baseStyles.rowBetween}>
                <Text
                  style={{
                    flex: 1,
                    fontSize: tokens.itemTitleSizePt,
                    fontWeight: tokens.headingWeight,
                    color: colors.heading,
                  }}
                >
                  {edu.degreeLine || edu.institution}
                </Text>
                {edu.dateRange ? (
                  <Text
                    style={{
                      fontSize: tokens.metaSizePt,
                      fontFamily: dateFont,
                      fontWeight: 600,
                      color: dateColor,
                    }}
                  >
                    {edu.dateRange}
                  </Text>
                ) : null}
              </View>
              <Text
                style={{
                  fontSize: tokens.metaSizePt,
                  fontStyle: isClassic || isAcademic ? "italic" : "normal",
                  color: colors.muted,
                  marginTop: 1,
                }}
              >
                {[edu.institution, edu.location, edu.grade].filter(Boolean).join(" · ")}
              </Text>
              {edu.coursework ? (
                <Text style={{ fontSize: tokens.metaSizePt, marginTop: 2.5 }}>
                  <Text style={{ fontWeight: 700, color: colors.heading }}>
                    Relevant Coursework:{" "}
                  </Text>
                  {edu.coursework}
                </Text>
              ) : null}
              {edu.description ? <Text style={{ marginTop: 2.5 }}>{edu.description}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}

      {section.kind === "skills" ? (
        <View style={isCompact ? baseStyles.twoColWrap : undefined}>
          {section.groups.map((group, idx) => {
            const style = layout.skillDisplayStyle;
            const forcePlain = isMinimal || style === "plain";
            const useTags = !isMinimal && (isTech || style === "tags");

            return (
              <View
                key={group.id}
                wrap={false}
                style={{
                  width: isCompact ? "48%" : "100%",
                  marginTop: !isCompact && idx > 0 ? 5 : 0,
                }}
              >
                {forcePlain ? (
                  <Text>
                    {group.category ? (
                      <Text style={{ fontWeight: 700, color: colors.heading }}>
                        {`${group.category}: `}
                      </Text>
                    ) : null}
                    {group.items.map((item) => item.name).join(isMinimal ? " · " : ", ")}
                  </Text>
                ) : useTags ? (
                  <>
                    {group.category ? (
                      <Text
                        style={{
                          fontSize: tokens.metaSizePt,
                          fontWeight: 700,
                          color: colors.heading,
                        }}
                      >
                        {group.category}
                      </Text>
                    ) : null}
                    <View style={baseStyles.tagWrap}>
                      {group.items.map((item) => (
                        <Text
                          key={item.id}
                          style={{
                            fontSize: Math.max(7.8, tokens.metaSizePt - 0.5),
                            fontFamily: isTech ? tokens.monoFont : tokens.bodyFont,
                            paddingVertical: 2,
                            paddingHorizontal: 5,
                            borderRadius: 3,
                            backgroundColor: isSidebar
                              ? "#FFFFFF"
                              : isTech
                                ? "#F8FAFC"
                                : "#F1F5F9",
                            color: isSidebar || isTech ? colors.heading : colors.primary,
                            borderWidth: isSidebar || isTech ? 0.5 : 0,
                            borderColor: "#CBD5E1",
                          }}
                        >
                          {item.name}
                        </Text>
                      ))}
                    </View>
                  </>
                ) : style === "proficiency" ? (
                  <Text>
                    {group.category ? (
                      <Text style={{ fontWeight: 700, color: colors.heading }}>
                        {`${group.category}: `}
                      </Text>
                    ) : null}
                    {group.items
                      .map((item) =>
                        item.level ? `${item.name} (${PROFICIENCY_LABELS[item.level]})` : item.name
                      )
                      .join(" · ")}
                  </Text>
                ) : (
                  <Text>
                    {group.category ? (
                      <Text style={{ fontWeight: 700, color: colors.heading }}>
                        {`${group.category}: `}
                      </Text>
                    ) : null}
                    {group.items.map((item) => item.name).join(", ")}
                  </Text>
                )}
              </View>
            );
          })}
        </View>
      ) : null}

      {section.kind === "projects" ? (
        <View>
          {section.items.map((proj, idx) => (
            <View
              key={proj.id}
              wrap={proj.highlights.length <= 3 ? false : true}
              style={{
                marginTop: idx === 0 ? 0 : itemGap,
                ...creativeLeftBorder,
              }}
            >
              <View style={baseStyles.rowBetween} minPresenceAhead={24}>
                <Text
                  style={{
                    flex: 1,
                    fontSize: tokens.itemTitleSizePt,
                    fontWeight: tokens.headingWeight,
                    color: colors.heading,
                  }}
                >
                  {proj.name}
                  {proj.role ? (
                    <Text style={{ fontWeight: 400, color: colors.muted }}>
                      {` — ${proj.role}`}
                    </Text>
                  ) : null}
                </Text>
                {proj.dateRange ? (
                  <Text
                    style={{
                      fontSize: tokens.metaSizePt,
                      fontFamily: dateFont,
                      fontWeight: 600,
                      color: dateColor,
                    }}
                  >
                    {proj.dateRange}
                  </Text>
                ) : null}
              </View>

              {proj.technologies.length > 0 ? (
                <Text
                  style={{
                    fontSize: Math.max(8, tokens.metaSizePt - 0.5),
                    fontFamily: isModern || isTech ? tokens.monoFont : tokens.bodyFont,
                    color: isMinimal ? colors.muted : colors.primary,
                    marginTop: 1.5,
                  }}
                >
                  {proj.technologies.join(" · ")}
                </Text>
              ) : null}

              {proj.projectUrl || proj.githubUrl ? (
                <View style={baseStyles.linkRow}>
                  {proj.projectUrl ? (
                    <Link
                      src={proj.projectUrl.href}
                      style={{
                        fontSize: Math.max(8, tokens.metaSizePt - 0.5),
                        fontFamily: isTech ? tokens.monoFont : tokens.bodyFont,
                        color: colors.primary,
                        textDecoration: "underline",
                      }}
                    >
                      {proj.projectUrl.displayText}
                    </Link>
                  ) : null}
                  {proj.githubUrl ? (
                    <Link
                      src={proj.githubUrl.href}
                      style={{
                        fontSize: Math.max(8, tokens.metaSizePt - 0.5),
                        fontFamily: isTech ? tokens.monoFont : tokens.bodyFont,
                        color: colors.primary,
                        textDecoration: "underline",
                      }}
                    >
                      {proj.githubUrl.displayText}
                    </Link>
                  ) : null}
                </View>
              ) : null}

              {proj.description ? <Text style={{ marginTop: 2.5 }}>{proj.description}</Text> : null}
              <PdfBulletList
                bullets={proj.highlights}
                tokens={tokens}
                accentColor={bulletColor}
              />
            </View>
          ))}
        </View>
      ) : null}

      {section.kind === "certifications" ? (
        <View style={isCompact ? baseStyles.twoColWrap : undefined}>
          {section.items.map((cert, idx) => (
            <View
              key={cert.id}
              wrap={false}
              style={{
                width: isCompact ? "48%" : "100%",
                marginTop: !isCompact && idx > 0 ? 6 : 0,
              }}
            >
              <View style={baseStyles.rowBetween}>
                <Text style={{ flex: 1, fontWeight: 700, color: colors.heading }}>{cert.name}</Text>
                {cert.dateRange && !isSidebar ? (
                  <Text
                    style={{
                      fontSize: tokens.metaSizePt,
                      fontFamily: dateFont,
                      color: colors.muted,
                    }}
                  >
                    {cert.dateRange}
                  </Text>
                ) : null}
              </View>
              <Text style={{ fontSize: tokens.metaSizePt, color: colors.muted }}>
                {[
                  cert.issuer,
                  isSidebar ? cert.dateRange : "",
                  cert.credentialId ? `ID: ${cert.credentialId}` : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
              {cert.credentialUrl ? (
                <Link
                  src={cert.credentialUrl.href}
                  style={{
                    fontSize: Math.max(8, tokens.metaSizePt - 0.5),
                    color: colors.primary,
                    textDecoration: "underline",
                    marginTop: 1,
                  }}
                >
                  {cert.credentialUrl.displayText}
                </Link>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}

      {section.kind === "languages" ? (
        isSidebar ? (
          <View>
            {section.items.map((lang, idx) => (
              <View
                key={lang.id}
                style={[baseStyles.rowBetween, { marginTop: idx === 0 ? 0 : 3 }]}
              >
                <Text style={{ fontWeight: 700, color: colors.heading }}>{lang.language}</Text>
                <Text style={{ fontSize: Math.max(8, tokens.metaSizePt - 0.5), color: colors.muted }}>
                  {lang.proficiency}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <Text>
            {section.items.map((lang) => `${lang.language} (${lang.proficiency})`).join("  ·  ")}
          </Text>
        )
      ) : null}

      {section.kind === "awards" ? (
        <View>
          {section.items.map((award, idx) => (
            <View key={award.id} wrap={false} style={{ marginTop: idx === 0 ? 0 : 6 }}>
              <View style={baseStyles.rowBetween}>
                <Text style={{ flex: 1, fontWeight: 700, color: colors.heading }}>{award.title}</Text>
                {award.dateLabel ? (
                  <Text
                    style={{
                      fontSize: tokens.metaSizePt,
                      fontFamily: dateFont,
                      color: colors.muted,
                    }}
                  >
                    {award.dateLabel}
                  </Text>
                ) : null}
              </View>
              {award.issuer ? (
                <Text style={{ fontSize: tokens.metaSizePt, color: colors.muted }}>
                  {award.issuer}
                </Text>
              ) : null}
              {award.description ? <Text style={{ marginTop: 1.5 }}>{award.description}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}

      {section.kind === "publications" ? (
        <View>
          {section.items.map((pub, idx) => (
            <View
              key={pub.id}
              wrap={false}
              style={{
                marginTop: idx === 0 ? 0 : 7,
                ...(isAcademic ? { paddingLeft: 16, textIndent: -16 } : {}),
              }}
            >
              {isAcademic ? (
                <>
                  <Text>
                    {pub.authors ? `${pub.authors}. ` : ""}
                    {pub.dateLabel ? `(${pub.dateLabel}). ` : ""}
                    <Text style={{ fontWeight: 700, color: colors.heading }}>
                      {`“${pub.title}.” `}
                    </Text>
                    {pub.publisher ? (
                      <Text style={{ fontStyle: "italic" }}>{`${pub.publisher}. `}</Text>
                    ) : null}
                  </Text>
                  {pub.url ? (
                    <Link
                      src={pub.url.href}
                      style={{
                        fontSize: Math.max(8, tokens.metaSizePt - 0.5),
                        color: colors.primary,
                        textDecoration: "underline",
                        textIndent: 0,
                      }}
                    >
                      {pub.url.displayText}
                    </Link>
                  ) : null}
                  {pub.summary ? (
                    <Text
                      style={{
                        marginTop: 2,
                        fontSize: tokens.metaSizePt,
                        color: colors.muted,
                        textIndent: 0,
                      }}
                    >
                      {pub.summary}
                    </Text>
                  ) : null}
                </>
              ) : (
                <>
                  <Text style={{ fontWeight: 700, color: colors.heading }}>{pub.title}</Text>
                  <Text style={{ fontSize: tokens.metaSizePt, color: colors.muted }}>
                    {[pub.authors, pub.publisher, pub.dateLabel].filter(Boolean).join(" · ")}
                  </Text>
                  {pub.url ? (
                    <Link
                      src={pub.url.href}
                      style={{
                        fontSize: Math.max(8, tokens.metaSizePt - 0.5),
                        color: colors.primary,
                        textDecoration: "underline",
                      }}
                    >
                      {pub.url.displayText}
                    </Link>
                  ) : null}
                  {pub.summary ? <Text style={{ marginTop: 2 }}>{pub.summary}</Text> : null}
                </>
              )}
            </View>
          ))}
        </View>
      ) : null}

      {section.kind === "activity" ? (
        <View>
          {section.items.map((act, idx) => (
            <View
              key={act.id}
              wrap={act.highlights.length <= 3 ? false : true}
              style={{ marginTop: idx === 0 ? 0 : itemGap }}
            >
              <View style={baseStyles.rowBetween} minPresenceAhead={24}>
                <Text
                  style={{
                    flex: 1,
                    fontSize: tokens.itemTitleSizePt,
                    fontWeight: tokens.headingWeight,
                    color: colors.heading,
                  }}
                >
                  {act.title}
                  {act.organization ? (
                    <Text
                      style={{
                        fontWeight: 400,
                        fontStyle: isAcademic || isClassic ? "italic" : "normal",
                        color: colors.muted,
                      }}
                    >
                      {` · ${act.organization}`}
                    </Text>
                  ) : null}
                </Text>
                {act.dateRange ? (
                  <Text
                    style={{
                      fontSize: tokens.metaSizePt,
                      fontFamily: dateFont,
                      fontWeight: 600,
                      color: dateColor,
                    }}
                  >
                    {act.dateRange}
                  </Text>
                ) : null}
              </View>
              {act.location ? (
                <Text style={{ fontSize: tokens.metaSizePt, color: colors.muted }}>
                  {act.location}
                </Text>
              ) : null}
              {act.description ? <Text style={{ marginTop: 2 }}>{act.description}</Text> : null}
              <PdfBulletList
                bullets={act.highlights}
                tokens={tokens}
                accentColor={bulletColor}
              />
            </View>
          ))}
        </View>
      ) : null}

      {section.kind === "interests" ? (
        <Text>{section.items.join("  ·  ")}</Text>
      ) : null}

      {section.kind === "references" ? (
        <View style={isSidebar ? undefined : baseStyles.twoColWrap}>
          {section.items.map((ref, idx) => (
            <View
              key={ref.id}
              wrap={false}
              style={{
                width: isSidebar ? "100%" : "47%",
                marginTop: isSidebar && idx > 0 ? 6 : 0,
              }}
            >
              <Text style={{ fontWeight: 700, color: colors.heading }}>{ref.name}</Text>
              <Text style={{ fontSize: tokens.metaSizePt, color: colors.muted }}>
                {[ref.role, ref.organization].filter(Boolean).join(", ")}
              </Text>
              {ref.relationship ? (
                <Text style={{ fontSize: Math.max(8, tokens.metaSizePt - 0.5), color: colors.muted }}>
                  {ref.relationship}
                </Text>
              ) : null}
              {ref.email || ref.phone ? (
                <Text style={{ fontSize: Math.max(8, tokens.metaSizePt - 0.5) }}>
                  {[ref.email, ref.phone].filter(Boolean).join(" · ")}
                </Text>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}

      {section.kind === "custom" ? (
        <View>
          {section.items.map((item, idx) => (
            <View
              key={item.id}
              wrap={item.highlights.length <= 3 ? false : true}
              style={{ marginTop: idx === 0 ? 0 : itemGap }}
            >
              <View style={baseStyles.rowBetween} minPresenceAhead={24}>
                <Text
                  style={{
                    flex: 1,
                    fontSize: tokens.itemTitleSizePt,
                    fontWeight: tokens.headingWeight,
                    color: colors.heading,
                  }}
                >
                  {item.title}
                  {item.subtitle ? (
                    <Text style={{ fontWeight: 400, color: colors.muted }}>
                      {` — ${item.subtitle}`}
                    </Text>
                  ) : null}
                </Text>
                {item.dateRange ? (
                  <Text
                    style={{
                      fontSize: tokens.metaSizePt,
                      fontFamily: dateFont,
                      fontWeight: 600,
                      color: dateColor,
                    }}
                  >
                    {item.dateRange}
                  </Text>
                ) : null}
              </View>
              {item.description ? <Text style={{ marginTop: 2 }}>{item.description}</Text> : null}
              <PdfBulletList
                bullets={item.highlights}
                tokens={tokens}
                accentColor={bulletColor}
              />
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}