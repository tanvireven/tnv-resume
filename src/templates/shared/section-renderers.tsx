import type * as React from "react";
import type {
  CVCustomization,
  NormalizedSection,
  SkillProficiency,
} from "@/features/cv/types/cv";
import type { ResolvedHtmlTokens } from "@/templates/shared/template-tokens";

export type SectionVisualVariant =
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

interface RenderSectionBodyProps {
  section: NormalizedSection;
  customization: CVCustomization;
  tokens: ResolvedHtmlTokens;
  variant: SectionVisualVariant;
}

const PROFICIENCY_LABELS: Record<SkillProficiency, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  expert: "Expert",
};

function BulletList({
  bullets,
  tokens,
  accentColor,
  compact = false,
}: {
  bullets: readonly string[];
  tokens: ResolvedHtmlTokens;
  accentColor: string;
  compact?: boolean;
}) {
  if (bullets.length === 0) return null;

  return (
    <ul className={compact ? "mt-1 space-y-0.5" : "mt-1.5 space-y-1"}>
      {bullets.map((line, index) => (
        <li key={index} className="flex items-start gap-2">
          <span
            aria-hidden="true"
            className="shrink-0 select-none"
            style={{ color: accentColor }}
          >
            {tokens.bulletGlyph}
          </span>
          <span className="min-w-0 flex-1">{line}</span>
        </li>
      ))}
    </ul>
  );
}

export function RenderSectionBody({
  section,
  customization,
  tokens,
  variant,
}: RenderSectionBodyProps): React.ReactNode {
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
  const isProfessional = variant === "professional";
  const isCompact = variant === "compact";

  const useAccentDates = isModern || isCreativeMain || isGraduate;
  const dateColor = useAccentDates ? colors.primary : colors.muted;
  const dateFont = isTech ? tokens.monoFont : tokens.bodyFont;
  const bulletColor = isClassic || isMinimal || isAcademic ? colors.body : colors.primary;
  const itemGap = isCompact ? Math.max(7, tokens.itemGapPx - 3) : tokens.itemGapPx;

  switch (section.kind) {
    case "summary":
      if (isExecutive) {
        return (
          <div
            className="rounded-xs border-l-[3px] px-4 py-3"
            style={{
              borderColor: colors.primary,
              backgroundColor: colors.sidebar,
            }}
          >
            <p className="whitespace-pre-line">{section.content}</p>
          </div>
        );
      }
      return <p className="whitespace-pre-line">{section.content}</p>;

    case "experience":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: `${itemGap}px` }}>
          {section.items.map((exp) => (
            <div
              key={exp.id}
              className={isCreativeMain ? "border-l-2 pl-3.5" : undefined}
              style={isCreativeMain ? { borderColor: `${colors.primary}35` } : undefined}
            >
              <div className="flex items-baseline justify-between gap-3">
                <p
                  style={{
                    fontSize: `${tokens.itemTitleSizePx}px`,
                    fontWeight: tokens.headingWeight,
                    color: colors.heading,
                  }}
                >
                  {exp.jobTitle}
                  {(isClassic || isAcademic) && exp.company ? (
                    <span className="font-normal italic" style={{ color: colors.body }}>
                      , {exp.company}
                    </span>
                  ) : isTech && exp.company ? (
                    <span className="font-normal" style={{ color: colors.muted }}>
                      {" "}
                      @ {exp.company}
                    </span>
                  ) : isMinimal && exp.company ? (
                    <span className="font-normal" style={{ color: colors.muted }}>
                      {" "}
                      · {exp.company}
                    </span>
                  ) : null}
                </p>
                {exp.dateRange ? (
                  <span
                    className="shrink-0 font-medium"
                    style={{
                      fontSize: `${tokens.metaSizePx}px`,
                      color: dateColor,
                      fontFamily: dateFont,
                    }}
                  >
                    {exp.dateRange}
                  </span>
                ) : null}
              </div>

              {!isClassic && !isAcademic && !isTech && !isMinimal && (exp.company || exp.location || exp.employmentType) ? (
                <p
                  className="mt-0.5 font-medium"
                  style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}
                >
                  {[exp.company, exp.employmentType, exp.location].filter(Boolean).join(" · ")}
                </p>
              ) : null}

              {(isClassic || isAcademic || isTech || isMinimal) &&
              (exp.location || exp.employmentType) ? (
                <p
                  className="mt-0.5"
                  style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}
                >
                  {[exp.employmentType, exp.location].filter(Boolean).join(" · ")}
                </p>
              ) : null}

              {exp.description ? (
                <p className={isCompact ? "mt-1 whitespace-pre-line" : "mt-1.5 whitespace-pre-line"}>
                  {exp.description}
                </p>
              ) : null}
              <BulletList
                bullets={exp.highlights}
                tokens={tokens}
                accentColor={bulletColor}
                compact={isCompact}
              />
            </div>
          ))}
        </div>
      );

    case "education":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: `${itemGap}px` }}>
          {section.items.map((edu) => (
            <div
              key={edu.id}
              className={
                isCreativeMain
                  ? "border-l-2 pl-3.5"
                  : isGraduate
                    ? "rounded-sm border border-[#E5E7EB] p-3"
                    : undefined
              }
              style={
                isCreativeMain
                  ? { borderColor: `${colors.primary}35` }
                  : isGraduate
                    ? { backgroundColor: `${colors.sidebar}80` }
                    : undefined
              }
            >
              <div className="flex items-baseline justify-between gap-3">
                <p
                  style={{
                    fontSize: `${tokens.itemTitleSizePx}px`,
                    fontWeight: tokens.headingWeight,
                    color: colors.heading,
                  }}
                >
                  {edu.degreeLine || edu.institution}
                </p>
                {edu.dateRange ? (
                  <span
                    className="shrink-0 font-medium"
                    style={{
                      fontSize: `${tokens.metaSizePx}px`,
                      color: dateColor,
                      fontFamily: dateFont,
                    }}
                  >
                    {edu.dateRange}
                  </span>
                ) : null}
              </div>

              <p
                className={isClassic || isAcademic ? "mt-0.5 italic" : "mt-0.5"}
                style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}
              >
                {[edu.institution, edu.location, edu.grade].filter(Boolean).join(" · ")}
              </p>

              {edu.coursework ? (
                <p className="mt-1" style={{ fontSize: `${tokens.metaSizePx}px` }}>
                  <strong style={{ color: colors.heading }}>Relevant Coursework: </strong>
                  <span>{edu.coursework}</span>
                </p>
              ) : null}

              {edu.description ? (
                <p className="mt-1 whitespace-pre-line">{edu.description}</p>
              ) : null}
            </div>
          ))}
        </div>
      );

    case "skills": {
      const style = layout.skillDisplayStyle;

      // Minimal enforces ultra-clean text without decorative pills
      if (isMinimal || style === "plain") {
        return (
          <div className={isCompact ? "grid grid-cols-2 gap-x-4 gap-y-1" : "space-y-1.5"}>
            {section.groups.map((group) => (
              <p key={group.id}>
                {group.category ? (
                  <strong style={{ color: colors.heading }}>{group.category}: </strong>
                ) : null}
                <span>
                  {group.items.map((item) => item.name).join(isMinimal ? " · " : ", ")}
                </span>
              </p>
            ))}
          </div>
        );
      }

      if (isTech || style === "tags") {
        return (
          <div className="space-y-2.5">
            {section.groups.map((group) => (
              <div key={group.id}>
                {group.category ? (
                  <p
                    className="mb-1.5 font-semibold"
                    style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.heading }}
                  >
                    {group.category}
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <span
                      key={item.id}
                      className="rounded px-2 py-0.5 font-medium"
                      style={{
                        fontSize: `${tokens.metaSizePx - 0.5}px`,
                        fontFamily: isTech ? tokens.monoFont : tokens.bodyFont,
                        backgroundColor: isSidebar
                          ? "#FFFFFF"
                          : isTech
                            ? "#F8FAFC"
                            : `${colors.primary}12`,
                        color: isSidebar || isTech ? colors.heading : colors.primary,
                        border:
                          isSidebar || isTech
                            ? "1px solid rgba(15, 23, 42, 0.14)"
                            : "none",
                      }}
                    >
                      {item.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        );
      }

      if (style === "proficiency") {
        return (
          <div className="space-y-2">
            {section.groups.map((group) => (
              <div key={group.id}>
                {group.category ? (
                  <p
                    className="mb-0.5 font-semibold"
                    style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.heading }}
                  >
                    {group.category}
                  </p>
                ) : null}
                <p>
                  {group.items
                    .map((item) =>
                      item.level ? `${item.name} (${PROFICIENCY_LABELS[item.level]})` : item.name
                    )
                    .join(" · ")}
                </p>
              </div>
            ))}
          </div>
        );
      }

      // Default: categorized (structured 2-col competency grid on Professional/Compact/Executive)
      return (
        <div
          className={
            isSidebar
              ? "space-y-2.5"
              : isProfessional || isCompact || isExecutive
                ? "grid grid-cols-2 gap-x-5 gap-y-2"
                : "grid grid-cols-1 gap-2 sm:grid-cols-2"
          }
        >
          {section.groups.map((group) => (
            <div key={group.id}>
              {group.category ? (
                <p
                  className="font-semibold"
                  style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.heading }}
                >
                  {group.category}
                </p>
              ) : null}
              <p className="mt-0.5">{group.items.map((item) => item.name).join(", ")}</p>
            </div>
          ))}
        </div>
      );
    }

    case "projects":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: `${itemGap}px` }}>
          {section.items.map((proj) => (
            <div
              key={proj.id}
              className={isCreativeMain ? "border-l-2 pl-3.5" : undefined}
              style={isCreativeMain ? { borderColor: `${colors.primary}35` } : undefined}
            >
              <div className="flex items-baseline justify-between gap-3">
                <p
                  style={{
                    fontSize: `${tokens.itemTitleSizePx}px`,
                    fontWeight: tokens.headingWeight,
                    color: colors.heading,
                  }}
                >
                  {proj.name}
                  {proj.role ? (
                    <span className="font-normal" style={{ color: colors.muted }}>
                      {" "}
                      — {proj.role}
                    </span>
                  ) : null}
                </p>
                {proj.dateRange ? (
                  <span
                    className="shrink-0 font-medium"
                    style={{
                      fontSize: `${tokens.metaSizePx}px`,
                      color: dateColor,
                      fontFamily: dateFont,
                    }}
                  >
                    {proj.dateRange}
                  </span>
                ) : null}
              </div>

              {proj.technologies.length > 0 ? (
                isTech ? (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {proj.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-1.5 py-0.5"
                        style={{
                          fontSize: `${tokens.metaSizePx - 1}px`,
                          fontFamily: tokens.monoFont,
                          color: colors.primary,
                        }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p
                    className="mt-0.5 font-medium"
                    style={{
                      fontSize: `${tokens.metaSizePx - 0.5}px`,
                      color: isMinimal ? colors.muted : colors.primary,
                      fontFamily: isModern ? tokens.monoFont : tokens.bodyFont,
                    }}
                  >
                    {proj.technologies.join(" · ")}
                  </p>
                )
              ) : null}

              {proj.projectUrl || proj.githubUrl ? (
                <div
                  className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5"
                  style={{
                    fontSize: `${tokens.metaSizePx - 0.5}px`,
                    fontFamily: isTech ? tokens.monoFont : tokens.bodyFont,
                  }}
                >
                  {proj.projectUrl ? (
                    <a
                      href={proj.projectUrl.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-black/20 underline-offset-2"
                      style={{ color: colors.primary }}
                    >
                      {proj.projectUrl.displayText}
                    </a>
                  ) : null}
                  {proj.githubUrl ? (
                    <a
                      href={proj.githubUrl.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-black/20 underline-offset-2"
                      style={{ color: colors.primary }}
                    >
                      {proj.githubUrl.displayText}
                    </a>
                  ) : null}
                </div>
              ) : null}

              {proj.description ? (
                <p className="mt-1 whitespace-pre-line">{proj.description}</p>
              ) : null}
              <BulletList
                bullets={proj.highlights}
                tokens={tokens}
                accentColor={bulletColor}
                compact={isCompact}
              />
            </div>
          ))}
        </div>
      );

    case "certifications":
      return (
        <div className={isCompact ? "grid grid-cols-2 gap-x-5 gap-y-1.5" : "space-y-2"}>
          {section.items.map((cert) => (
            <div key={cert.id}>
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-semibold" style={{ color: colors.heading }}>
                  {cert.name}
                </p>
                {cert.dateRange && !isSidebar ? (
                  <span
                    className="shrink-0"
                    style={{
                      fontSize: `${tokens.metaSizePx}px`,
                      color: colors.muted,
                      fontFamily: dateFont,
                    }}
                  >
                    {cert.dateRange}
                  </span>
                ) : null}
              </div>
              <p style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}>
                {[
                  cert.issuer,
                  isSidebar ? cert.dateRange : "",
                  cert.credentialId ? `ID: ${cert.credentialId}` : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {cert.credentialUrl ? (
                <a
                  href={cert.credentialUrl.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-black/20 underline-offset-2"
                  style={{ fontSize: `${tokens.metaSizePx - 0.5}px`, color: colors.primary }}
                >
                  {cert.credentialUrl.displayText}
                </a>
              ) : null}
            </div>
          ))}
        </div>
      );

    case "languages":
      return isSidebar ? (
        <ul className="space-y-1.5">
          {section.items.map((lang) => (
            <li key={lang.id} className="flex items-baseline justify-between gap-2">
              <span className="font-semibold" style={{ color: colors.heading }}>
                {lang.language}
              </span>
              <span style={{ fontSize: `${tokens.metaSizePx - 0.5}px`, color: colors.muted }}>
                {lang.proficiency}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p>
          {section.items.map((lang) => `${lang.language} (${lang.proficiency})`).join("  ·  ")}
        </p>
      );

    case "awards":
      return (
        <div className={isCompact ? "grid grid-cols-2 gap-x-5 gap-y-1.5" : "space-y-2"}>
          {section.items.map((award) => (
            <div key={award.id}>
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-semibold" style={{ color: colors.heading }}>
                  {award.title}
                </p>
                {award.dateLabel ? (
                  <span
                    className="shrink-0"
                    style={{
                      fontSize: `${tokens.metaSizePx}px`,
                      color: colors.muted,
                      fontFamily: dateFont,
                    }}
                  >
                    {award.dateLabel}
                  </span>
                ) : null}
              </div>
              {award.issuer ? (
                <p style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}>
                  {award.issuer}
                </p>
              ) : null}
              {award.description ? <p className="mt-0.5">{award.description}</p> : null}
            </div>
          ))}
        </div>
      );

    case "publications":
      if (isAcademic) {
        // Authentic scholarly hanging-indent bibliography format
        return (
          <div className="space-y-2.5">
            {section.items.map((pub) => (
              <div key={pub.id} className="pl-6 -indent-6">
                <p>
                  {pub.authors ? <span>{pub.authors}. </span> : null}
                  {pub.dateLabel ? <span>({pub.dateLabel}). </span> : null}
                  <strong style={{ color: colors.heading }}>&ldquo;{pub.title}.&rdquo; </strong>
                  {pub.publisher ? <em style={{ color: colors.body }}>{pub.publisher}. </em> : null}
                  {pub.url ? (
                    <a
                      href={pub.url.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-black/25 underline-offset-2"
                      style={{ color: colors.primary }}
                    >
                      {pub.url.displayText}
                    </a>
                  ) : null}
                </p>
                {pub.summary ? (
                  <p className="mt-0.5 indent-0" style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}>
                    {pub.summary}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        );
      }

      return (
        <div className="space-y-2.5">
          {section.items.map((pub) => (
            <div key={pub.id}>
              <p className="font-semibold" style={{ color: colors.heading }}>
                {pub.title}
              </p>
              <p style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}>
                {[pub.authors, pub.publisher, pub.dateLabel].filter(Boolean).join(" · ")}
              </p>
              {pub.url ? (
                <a
                  href={pub.url.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-black/20 underline-offset-2"
                  style={{ fontSize: `${tokens.metaSizePx - 0.5}px`, color: colors.primary }}
                >
                  {pub.url.displayText}
                </a>
              ) : null}
              {pub.summary ? <p className="mt-1">{pub.summary}</p> : null}
            </div>
          ))}
        </div>
      );

    case "activity":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: `${itemGap}px` }}>
          {section.items.map((act) => (
            <div key={act.id}>
              <div className="flex items-baseline justify-between gap-3">
                <p
                  style={{
                    fontSize: `${tokens.itemTitleSizePx}px`,
                    fontWeight: tokens.headingWeight,
                    color: colors.heading,
                  }}
                >
                  {act.title}
                  {act.organization ? (
                    <span
                      className={isAcademic || isClassic ? "font-normal italic" : "font-normal"}
                      style={{ color: colors.muted }}
                    >
                      {" "}
                      · {act.organization}
                    </span>
                  ) : null}
                </p>
                {act.dateRange ? (
                  <span
                    className="shrink-0 font-medium"
                    style={{
                      fontSize: `${tokens.metaSizePx}px`,
                      color: dateColor,
                      fontFamily: dateFont,
                    }}
                  >
                    {act.dateRange}
                  </span>
                ) : null}
              </div>
              {act.location ? (
                <p style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}>
                  {act.location}
                </p>
              ) : null}
              {act.description ? (
                <p className="mt-1 whitespace-pre-line">{act.description}</p>
              ) : null}
              <BulletList
                bullets={act.highlights}
                tokens={tokens}
                accentColor={bulletColor}
                compact={isCompact}
              />
            </div>
          ))}
        </div>
      );

    case "interests":
      return isSidebar ? (
        <div className="flex flex-wrap gap-1.5">
          {section.items.map((interest) => (
            <span
              key={interest}
              className="rounded border border-black/10 bg-white px-2 py-0.5"
              style={{ fontSize: `${tokens.metaSizePx - 0.5}px`, color: colors.heading }}
            >
              {interest}
            </span>
          ))}
        </div>
      ) : (
        <p>{section.items.join("  ·  ")}</p>
      );

    case "references":
      return (
        <div className={isSidebar ? "space-y-2.5" : "grid grid-cols-1 gap-3 sm:grid-cols-2"}>
          {section.items.map((ref) => (
            <div key={ref.id}>
              <p className="font-semibold" style={{ color: colors.heading }}>
                {ref.name}
              </p>
              <p style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}>
                {[ref.role, ref.organization].filter(Boolean).join(", ")}
              </p>
              {ref.relationship ? (
                <p style={{ fontSize: `${tokens.metaSizePx - 0.5}px`, color: colors.muted }}>
                  {ref.relationship}
                </p>
              ) : null}
              {ref.email || ref.phone ? (
                <p style={{ fontSize: `${tokens.metaSizePx - 0.5}px` }}>
                  {[ref.email, ref.phone].filter(Boolean).join(" · ")}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      );

    case "custom":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: `${itemGap}px` }}>
          {section.items.map((item) => (
            <div key={item.id}>
              <div className="flex items-baseline justify-between gap-3">
                <p
                  style={{
                    fontSize: `${tokens.itemTitleSizePx}px`,
                    fontWeight: tokens.headingWeight,
                    color: colors.heading,
                  }}
                >
                  {item.title}
                  {item.subtitle ? (
                    <span className="font-normal" style={{ color: colors.muted }}>
                      {" "}
                      — {item.subtitle}
                    </span>
                  ) : null}
                </p>
                {item.dateRange ? (
                  <span
                    className="shrink-0 font-medium"
                    style={{
                      fontSize: `${tokens.metaSizePx}px`,
                      color: dateColor,
                      fontFamily: dateFont,
                    }}
                  >
                    {item.dateRange}
                  </span>
                ) : null}
              </div>
              {item.description ? (
                <p className="mt-1 whitespace-pre-line">{item.description}</p>
              ) : null}
              <BulletList
                bullets={item.highlights}
                tokens={tokens}
                accentColor={bulletColor}
                compact={isCompact}
              />
            </div>
          ))}
        </div>
      );
  }
}