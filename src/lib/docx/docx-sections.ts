import {
  BorderStyle,
  ExternalHyperlink,
  HeadingLevel,
  Paragraph,
  ShadingType,
  TabStopType,
  TextRun,
  UnderlineType,
} from "docx";
import type {
  CVCustomization,
  NormalizedSection,
  SkillProficiency,
  TemplateId,
} from "@/features/cv/types/cv";
import type { ResolvedDocxTokens } from "@/lib/docx/docx-tokens";

const PROFICIENCY_LABELS: Record<SkillProficiency, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  expert: "Expert",
};

export interface SectionBuildOptions {
  templateId: TemplateId;
  customization: CVCustomization;
  tokens: ResolvedDocxTokens;
  rightTabPositionTwip: number;
  isClassicStyle: boolean;
  isSidebarColumn?: boolean;
  isFirstSection?: boolean;
}

export function createDocxHyperlink(
  displayText: string,
  href: string,
  tokens: ResolvedDocxTokens,
  sizeHp?: number
): ExternalHyperlink {
  return new ExternalHyperlink({
    link: href,
    children: [
      new TextRun({
        text: displayText,
        font: tokens.bodyFont,
        size: sizeHp ?? tokens.metaSizeHp,
        color: tokens.colors.primary,
        underline: { type: UnderlineType.SINGLE, color: tokens.colors.primary },
      }),
    ],
  });
}

function createSectionHeadingParagraph(
  title: string,
  options: SectionBuildOptions
): Paragraph {
  const {
    templateId,
    customization,
    tokens,
    isSidebarColumn = false,
    isFirstSection = false,
  } = options;

  const isProfessional = templateId === "professional" && !isSidebarColumn;
  const isTech = templateId === "tech" && !isSidebarColumn;
  const isMinimal = templateId === "minimal" && !isSidebarColumn;
  const isCompact = templateId === "compact" && !isSidebarColumn;

  const headingLabel = isTech ? `// ${title.toUpperCase()}` : title.toUpperCase();
  const spaceBefore = isFirstSection
    ? 60
    : isCompact
      ? Math.max(120, tokens.sectionSpaceBeforeTwip - 60)
      : tokens.sectionSpaceBeforeTwip;

  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    keepNext: true,
    spacing: {
      before: spaceBefore,
      after: isCompact ? 50 : 80,
    },
    shading: isProfessional
      ? {
          type: ShadingType.CLEAR,
          color: "auto",
          fill: tokens.colors.sidebar,
        }
      : undefined,
    border: isProfessional
      ? {
          left: {
            style: BorderStyle.SINGLE,
            size: 16,
            color: tokens.colors.primary,
            space: 6,
          },
        }
      : customization.layout.showDividers || isSidebarColumn
        ? {
            bottom: {
              style: BorderStyle.SINGLE,
              size: isMinimal ? 2 : 4,
              color: isSidebarColumn || isMinimal ? "CBD5E1" : tokens.colors.primary,
              space: 3,
            },
          }
        : undefined,
    children: [
      new TextRun({
        text: headingLabel,
        bold: true,
        font: isTech ? "Consolas" : tokens.headingFont,
        size: isSidebarColumn
          ? Math.max(17, tokens.sectionTitleSizeHp - 2)
          : isCompact
            ? Math.max(18, tokens.sectionTitleSizeHp - 1)
            : tokens.sectionTitleSizeHp,
        color: isMinimal
          ? tokens.colors.muted
          : isProfessional
            ? tokens.colors.heading
            : tokens.colors.primary,
      }),
    ],
  });
}

function createEntryTitleRow(
  primaryText: string,
  secondaryInline: string | null,
  dateRange: string,
  options: SectionBuildOptions,
  isFirstItem: boolean
): Paragraph {
  const {
    templateId,
    tokens,
    rightTabPositionTwip,
    isClassicStyle,
    isSidebarColumn = false,
  } = options;
  const isTech = templateId === "tech";
  const isCompact = templateId === "compact";

  const children: TextRun[] = [
    new TextRun({
      text: primaryText,
      bold: true,
      font: tokens.bodyFont,
      size: tokens.itemTitleSizeHp,
      color: tokens.colors.heading,
    }),
  ];

  if (secondaryInline) {
    children.push(
      new TextRun({
        text: secondaryInline,
        italics: isClassicStyle,
        font: tokens.bodyFont,
        size: tokens.itemTitleSizeHp,
        color: isClassicStyle ? tokens.colors.body : tokens.colors.muted,
      })
    );
  }

  if (dateRange && !isSidebarColumn) {
    children.push(
      new TextRun({
        text: `\t${dateRange}`,
        bold: !isClassicStyle,
        font: isTech ? "Consolas" : tokens.bodyFont,
        size: tokens.metaSizeHp,
        color: isClassicStyle ? tokens.colors.muted : tokens.colors.primary,
      })
    );
  }

  return new Paragraph({
    keepNext: true,
    keepLines: true,
    tabStops:
      dateRange && !isSidebarColumn
        ? [{ type: TabStopType.RIGHT, position: rightTabPositionTwip }]
        : undefined,
    spacing: {
      before: isFirstItem
        ? 20
        : isCompact
          ? Math.max(70, tokens.itemSpaceBeforeTwip - 40)
          : tokens.itemSpaceBeforeTwip,
      after: isCompact ? 20 : 30,
      line: tokens.lineSpacingTwip,
    },
    children,
  });
}

function createBulletParagraphs(
  bullets: readonly string[],
  tokens: ResolvedDocxTokens,
  compact = false
): Paragraph[] {
  return bullets.map(
    (line) =>
      new Paragraph({
        keepLines: true,
        indent: { left: 320, hanging: 180 },
        spacing: {
          before: compact ? 10 : 20,
          after: compact ? 20 : 35,
          line: tokens.lineSpacingTwip,
        },
        children: [
          new TextRun({
            text: tokens.bulletPrefix,
            font: tokens.bodyFont,
            size: tokens.bodySizeHp,
            color: tokens.colors.primary,
          }),
          new TextRun({
            text: line,
            font: tokens.bodyFont,
            size: tokens.bodySizeHp,
            color: tokens.colors.body,
          }),
        ],
      })
  );
}

/**
 * Builds native editable Word paragraphs for any NormalizedSection across all 10 template archetypes.
 */
export function buildDocxSectionParagraphs(
  section: NormalizedSection,
  options: SectionBuildOptions
): Paragraph[] {
  const { templateId, customization, tokens, isClassicStyle, isSidebarColumn = false } = options;
  const isExecutive = templateId === "executive";
  const isAcademic = templateId === "academic";
  const isGraduate = templateId === "graduate";
  const isTech = templateId === "tech";
  const isCompact = templateId === "compact";

  const paragraphs: Paragraph[] = [createSectionHeadingParagraph(section.title, options)];

  switch (section.kind) {
    case "summary": {
      const blocks = section.content
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean);
      const safeBlocks = blocks.length > 0 ? blocks : [section.content];

      safeBlocks.forEach((text, idx) => {
        paragraphs.push(
          new Paragraph({
            spacing: { before: idx === 0 ? 20 : 80, after: 60, line: tokens.lineSpacingTwip },
            shading: isExecutive
              ? { type: ShadingType.CLEAR, color: "auto", fill: tokens.colors.sidebar }
              : undefined,
            border: isExecutive
              ? {
                  left: {
                    style: BorderStyle.SINGLE,
                    size: 16,
                    color: tokens.colors.primary,
                    space: 8,
                  },
                }
              : undefined,
            children: [
              new TextRun({
                text,
                font: tokens.bodyFont,
                size: tokens.bodySizeHp,
                color: tokens.colors.body,
              }),
            ],
          })
        );
      });
      break;
    }

    case "experience": {
      section.items.forEach((exp, idx) => {
        const inlineCompany = isClassicStyle && exp.company
          ? `, ${exp.company}`
          : isTech && exp.company
            ? ` @ ${exp.company}`
            : null;

        paragraphs.push(
          createEntryTitleRow(
            exp.jobTitle || exp.company,
            inlineCompany,
            exp.dateRange,
            options,
            idx === 0
          )
        );

        const metaParts =
          isClassicStyle || isTech
            ? [exp.employmentType, exp.location]
            : [exp.company, exp.employmentType, exp.location];
        const metaLine = metaParts.filter(Boolean).join(" · ");
        if (metaLine) {
          paragraphs.push(
            new Paragraph({
              keepNext: exp.highlights.length > 0 || exp.description.length > 0,
              spacing: { before: 0, after: isCompact ? 25 : 40, line: tokens.lineSpacingTwip },
              children: [
                new TextRun({
                  text: metaLine,
                  font: tokens.bodyFont,
                  size: tokens.metaSizeHp,
                  color: tokens.colors.muted,
                }),
              ],
            })
          );
        }

        if (exp.description) {
          paragraphs.push(
            new Paragraph({
              spacing: { before: 15, after: isCompact ? 25 : 40, line: tokens.lineSpacingTwip },
              children: [
                new TextRun({
                  text: exp.description,
                  font: tokens.bodyFont,
                  size: tokens.bodySizeHp,
                  color: tokens.colors.body,
                }),
              ],
            })
          );
        }

        paragraphs.push(...createBulletParagraphs(exp.highlights, tokens, isCompact));
      });
      break;
    }

    case "education": {
      section.items.forEach((edu, idx) => {
        paragraphs.push(
          createEntryTitleRow(
            edu.degreeLine || edu.institution,
            null,
            edu.dateRange,
            options,
            idx === 0
          )
        );

        const subtitle = [edu.institution, edu.location, edu.grade].filter(Boolean).join(" · ");
        if (subtitle) {
          paragraphs.push(
            new Paragraph({
              spacing: { before: 0, after: 35, line: tokens.lineSpacingTwip },
              shading: isGraduate
                ? { type: ShadingType.CLEAR, color: "auto", fill: tokens.colors.sidebar }
                : undefined,
              children: [
                new TextRun({
                  text: subtitle,
                  italics: isClassicStyle || isAcademic,
                  font: tokens.bodyFont,
                  size: tokens.metaSizeHp,
                  color: tokens.colors.muted,
                }),
              ],
            })
          );
        }

        if (edu.coursework) {
          paragraphs.push(
            new Paragraph({
              spacing: { before: 15, after: 35, line: tokens.lineSpacingTwip },
              children: [
                new TextRun({
                  text: "Relevant Coursework: ",
                  bold: true,
                  font: tokens.bodyFont,
                  size: tokens.metaSizeHp,
                  color: tokens.colors.heading,
                }),
                new TextRun({
                  text: edu.coursework,
                  font: tokens.bodyFont,
                  size: tokens.metaSizeHp,
                  color: tokens.colors.body,
                }),
              ],
            })
          );
        }

        if (edu.description) {
          paragraphs.push(
            new Paragraph({
              spacing: { before: 15, after: 40, line: tokens.lineSpacingTwip },
              children: [
                new TextRun({
                  text: edu.description,
                  font: tokens.bodyFont,
                  size: tokens.bodySizeHp,
                  color: tokens.colors.body,
                }),
              ],
            })
          );
        }
      });
      break;
    }

    case "skills": {
      const style = customization.layout.skillDisplayStyle;
      section.groups.forEach((group, idx) => {
        const valuesText =
          style === "proficiency"
            ? group.items
                .map((item) =>
                  item.level ? `${item.name} (${PROFICIENCY_LABELS[item.level]})` : item.name
                )
                .join(" · ")
            : group.items.map((item) => item.name).join(templateId === "minimal" ? " · " : ", ");

        const runs: TextRun[] = [];
        if (group.category) {
          runs.push(
            new TextRun({
              text: `${group.category}: `,
              bold: true,
              font: tokens.bodyFont,
              size: tokens.bodySizeHp,
              color: tokens.colors.heading,
            })
          );
        }
        runs.push(
          new TextRun({
            text: valuesText,
            font: isTech ? "Consolas" : tokens.bodyFont,
            size: isTech ? tokens.metaSizeHp : tokens.bodySizeHp,
            color: tokens.colors.body,
          })
        );

        paragraphs.push(
          new Paragraph({
            spacing: {
              before: idx === 0 ? 20 : isCompact ? 30 : 50,
              after: isCompact ? 25 : 40,
              line: tokens.lineSpacingTwip,
            },
            children: runs,
          })
        );
      });
      break;
    }

    case "projects": {
      section.items.forEach((proj, idx) => {
        paragraphs.push(
          createEntryTitleRow(
            proj.name,
            proj.role ? ` — ${proj.role}` : null,
            proj.dateRange,
            options,
            idx === 0
          )
        );

        if (proj.technologies.length > 0) {
          paragraphs.push(
            new Paragraph({
              spacing: { before: 0, after: 30, line: tokens.lineSpacingTwip },
              children: [
                new TextRun({
                  text: proj.technologies.join(" · "),
                  font: isTech ? "Consolas" : tokens.bodyFont,
                  size: tokens.metaSizeHp,
                  color: tokens.colors.primary,
                }),
              ],
            })
          );
        }

        if (proj.projectUrl || proj.githubUrl) {
          const linkNodes: Array<ExternalHyperlink | TextRun> = [];
          if (proj.projectUrl) {
            linkNodes.push(
              createDocxHyperlink(proj.projectUrl.displayText, proj.projectUrl.href, tokens)
            );
          }
          if (proj.projectUrl && proj.githubUrl) {
            linkNodes.push(
              new TextRun({
                text: "  ·  ",
                font: tokens.bodyFont,
                size: tokens.metaSizeHp,
                color: tokens.colors.muted,
              })
            );
          }
          if (proj.githubUrl) {
            linkNodes.push(
              createDocxHyperlink(proj.githubUrl.displayText, proj.githubUrl.href, tokens)
            );
          }

          paragraphs.push(
            new Paragraph({
              spacing: { before: 0, after: 35, line: tokens.lineSpacingTwip },
              children: linkNodes,
            })
          );
        }

        if (proj.description) {
          paragraphs.push(
            new Paragraph({
              spacing: { before: 15, after: 35, line: tokens.lineSpacingTwip },
              children: [
                new TextRun({
                  text: proj.description,
                  font: tokens.bodyFont,
                  size: tokens.bodySizeHp,
                  color: tokens.colors.body,
                }),
              ],
            })
          );
        }

        paragraphs.push(...createBulletParagraphs(proj.highlights, tokens, isCompact));
      });
      break;
    }

    case "certifications": {
      section.items.forEach((cert, idx) => {
        paragraphs.push(
          createEntryTitleRow(
            cert.name,
            null,
            isSidebarColumn ? "" : cert.dateRange,
            options,
            idx === 0
          )
        );

        const details = [
          cert.issuer,
          isSidebarColumn ? cert.dateRange : "",
          cert.credentialId ? `ID: ${cert.credentialId}` : "",
        ]
          .filter(Boolean)
          .join(" · ");

        if (details) {
          paragraphs.push(
            new Paragraph({
              spacing: { before: 0, after: 25, line: tokens.lineSpacingTwip },
              children: [
                new TextRun({
                  text: details,
                  font: tokens.bodyFont,
                  size: tokens.metaSizeHp,
                  color: tokens.colors.muted,
                }),
              ],
            })
          );
        }

        if (cert.credentialUrl) {
          paragraphs.push(
            new Paragraph({
              spacing: { before: 0, after: 40, line: tokens.lineSpacingTwip },
              children: [
                createDocxHyperlink(
                  cert.credentialUrl.displayText,
                  cert.credentialUrl.href,
                  tokens
                ),
              ],
            })
          );
        }
      });
      break;
    }

    case "languages": {
      if (isSidebarColumn) {
        section.items.forEach((lang, idx) => {
          paragraphs.push(
            new Paragraph({
              spacing: { before: idx === 0 ? 20 : 40, after: 30, line: tokens.lineSpacingTwip },
              children: [
                new TextRun({
                  text: `${lang.language}: `,
                  bold: true,
                  font: tokens.bodyFont,
                  size: tokens.bodySizeHp,
                  color: tokens.colors.heading,
                }),
                new TextRun({
                  text: lang.proficiency,
                  font: tokens.bodyFont,
                  size: tokens.metaSizeHp,
                  color: tokens.colors.muted,
                }),
              ],
            })
          );
        });
      } else {
        paragraphs.push(
          new Paragraph({
            spacing: { before: 20, after: 40, line: tokens.lineSpacingTwip },
            children: [
              new TextRun({
                text: section.items
                  .map((lang) => `${lang.language} (${lang.proficiency})`)
                  .join("  ·  "),
                font: tokens.bodyFont,
                size: tokens.bodySizeHp,
                color: tokens.colors.body,
              }),
            ],
          })
        );
      }
      break;
    }

    case "awards": {
      section.items.forEach((award, idx) => {
        paragraphs.push(
          createEntryTitleRow(
            award.title,
            award.issuer ? ` — ${award.issuer}` : null,
            award.dateLabel,
            options,
            idx === 0
          )
        );
        if (award.description) {
          paragraphs.push(
            new Paragraph({
              spacing: { before: 10, after: 40, line: tokens.lineSpacingTwip },
              children: [
                new TextRun({
                  text: award.description,
                  font: tokens.bodyFont,
                  size: tokens.bodySizeHp,
                  color: tokens.colors.body,
                }),
              ],
            })
          );
        }
      });
      break;
    }

    case "publications": {
      section.items.forEach((pub, idx) => {
        if (isAcademic) {
          const runs: Array<TextRun | ExternalHyperlink> = [];
          if (pub.authors) {
            runs.push(
              new TextRun({
                text: `${pub.authors}. `,
                font: tokens.bodyFont,
                size: tokens.bodySizeHp,
                color: tokens.colors.body,
              })
            );
          }
          if (pub.dateLabel) {
            runs.push(
              new TextRun({
                text: `(${pub.dateLabel}). `,
                font: tokens.bodyFont,
                size: tokens.bodySizeHp,
                color: tokens.colors.body,
              })
            );
          }
          runs.push(
            new TextRun({
              text: `“${pub.title}.” `,
              bold: true,
              font: tokens.bodyFont,
              size: tokens.bodySizeHp,
              color: tokens.colors.heading,
            })
          );
          if (pub.publisher) {
            runs.push(
              new TextRun({
                text: `${pub.publisher}. `,
                italics: true,
                font: tokens.bodyFont,
                size: tokens.bodySizeHp,
                color: tokens.colors.body,
              })
            );
          }
          if (pub.url) {
            runs.push(createDocxHyperlink(pub.url.displayText, pub.url.href, tokens));
          }

          paragraphs.push(
            new Paragraph({
              indent: { left: 360, hanging: 360 },
              spacing: { before: idx === 0 ? 20 : 80, after: 40, line: tokens.lineSpacingTwip },
              children: runs,
            })
          );
        } else {
          paragraphs.push(createEntryTitleRow(pub.title, null, pub.dateLabel, options, idx === 0));
          const pubMeta = [pub.authors, pub.publisher].filter(Boolean).join(" · ");
          if (pubMeta) {
            paragraphs.push(
              new Paragraph({
                spacing: { before: 0, after: 25, line: tokens.lineSpacingTwip },
                children: [
                  new TextRun({
                    text: pubMeta,
                    font: tokens.bodyFont,
                    size: tokens.metaSizeHp,
                    color: tokens.colors.muted,
                  }),
                ],
              })
            );
          }
          if (pub.url) {
            paragraphs.push(
              new Paragraph({
                spacing: { before: 0, after: 25, line: tokens.lineSpacingTwip },
                children: [createDocxHyperlink(pub.url.displayText, pub.url.href, tokens)],
              })
            );
          }
        }

        if (pub.summary) {
          paragraphs.push(
            new Paragraph({
              spacing: { before: 10, after: 40, line: tokens.lineSpacingTwip },
              children: [
                new TextRun({
                  text: pub.summary,
                  font: tokens.bodyFont,
                  size: tokens.bodySizeHp,
                  color: tokens.colors.body,
                }),
              ],
            })
          );
        }
      });
      break;
    }

    case "activity": {
      section.items.forEach((act, idx) => {
        paragraphs.push(
          createEntryTitleRow(
            act.title,
            act.organization ? ` · ${act.organization}` : null,
            act.dateRange,
            options,
            idx === 0
          )
        );
        if (act.location) {
          paragraphs.push(
            new Paragraph({
              spacing: { before: 0, after: 25, line: tokens.lineSpacingTwip },
              children: [
                new TextRun({
                  text: act.location,
                  font: tokens.bodyFont,
                  size: tokens.metaSizeHp,
                  color: tokens.colors.muted,
                }),
              ],
            })
          );
        }
        if (act.description) {
          paragraphs.push(
            new Paragraph({
              spacing: { before: 10, after: 35, line: tokens.lineSpacingTwip },
              children: [
                new TextRun({
                  text: act.description,
                  font: tokens.bodyFont,
                  size: tokens.bodySizeHp,
                  color: tokens.colors.body,
                }),
              ],
            })
          );
        }
        paragraphs.push(...createBulletParagraphs(act.highlights, tokens, isCompact));
      });
      break;
    }

    case "interests": {
      paragraphs.push(
        new Paragraph({
          spacing: { before: 20, after: 40, line: tokens.lineSpacingTwip },
          children: [
            new TextRun({
              text: section.items.join("  ·  "),
              font: tokens.bodyFont,
              size: tokens.bodySizeHp,
              color: tokens.colors.body,
            }),
          ],
        })
      );
      break;
    }

    case "references": {
      section.items.forEach((ref, idx) => {
        paragraphs.push(
          new Paragraph({
            keepNext: true,
            spacing: { before: idx === 0 ? 20 : 100, after: 20, line: tokens.lineSpacingTwip },
            children: [
              new TextRun({
                text: ref.name,
                bold: true,
                font: tokens.bodyFont,
                size: tokens.itemTitleSizeHp,
                color: tokens.colors.heading,
              }),
              ref.relationship
                ? new TextRun({
                    text: ` (${ref.relationship})`,
                    font: tokens.bodyFont,
                    size: tokens.metaSizeHp,
                    color: tokens.colors.muted,
                  })
                : new TextRun({ text: "" }),
            ],
          })
        );

        const roleOrg = [ref.role, ref.organization].filter(Boolean).join(", ");
        if (roleOrg) {
          paragraphs.push(
            new Paragraph({
              spacing: { before: 0, after: 20, line: tokens.lineSpacingTwip },
              children: [
                new TextRun({
                  text: roleOrg,
                  font: tokens.bodyFont,
                  size: tokens.metaSizeHp,
                  color: tokens.colors.muted,
                }),
              ],
            })
          );
        }

        const contact = [ref.email, ref.phone].filter(Boolean).join(" · ");
        if (contact) {
          paragraphs.push(
            new Paragraph({
              spacing: { before: 0, after: 40, line: tokens.lineSpacingTwip },
              children: [
                new TextRun({
                  text: contact,
                  font: tokens.bodyFont,
                  size: tokens.metaSizeHp,
                  color: tokens.colors.body,
                }),
              ],
            })
          );
        }
      });
      break;
    }

    case "custom": {
      section.items.forEach((item, idx) => {
        paragraphs.push(
          createEntryTitleRow(
            item.title,
            item.subtitle ? ` — ${item.subtitle}` : null,
            item.dateRange,
            options,
            idx === 0
          )
        );
        if (item.description) {
          paragraphs.push(
            new Paragraph({
              spacing: { before: 10, after: 35, line: tokens.lineSpacingTwip },
              children: [
                new TextRun({
                  text: item.description,
                  font: tokens.bodyFont,
                  size: tokens.bodySizeHp,
                  color: tokens.colors.body,
                }),
              ],
            })
          );
        }
        paragraphs.push(...createBulletParagraphs(item.highlights, tokens, isCompact));
      });
      break;
    }
  }

  return paragraphs;
}