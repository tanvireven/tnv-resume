import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  HeadingLevel,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import type { CVDocument, NormalizedCVViewModel, NormalizedSection } from "@/features/cv/types/cv";
import { buildNormalizedCV } from "@/features/cv/utils/normalize-cv";
import { sanitizeFilename } from "@/features/cv/utils/sanitize";
import { buildDocxSectionParagraphs, createDocxHyperlink } from "@/lib/docx/docx-sections";
import {
  decodePhotoDataUrlForDocx,
  resolveDocxTokens,
  type ResolvedDocxTokens,
} from "@/lib/docx/docx-tokens";
import { CREATIVE_SIDEBAR_SECTIONS, getTemplateDefinition } from "@/templates/registry";

export type DocxLayoutPreference = "template-default" | "two-column" | "ats-single";

export interface GeneratedDocxBlobResult {
  blob: Blob;
  filename: string;
}

export interface GeneratedDocxBufferResult {
  buffer: Buffer;
  filename: string;
}

const SIDEBAR_SECTION_SET = new Set<string>(CREATIVE_SIDEBAR_SECTIONS);

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
} as const;

function buildSingleColumnHeader(
  viewModel: NormalizedCVViewModel,
  tokens: ResolvedDocxTokens,
  isClassicStyle: boolean
): Array<Paragraph | Table> {
  const { personalInfo, customization, templateId } = viewModel;
  const isCentered = customization.layout.headerAlignment === "center";
  const alignment = isCentered ? AlignmentType.CENTER : AlignmentType.LEFT;
  const decodedPhoto = decodePhotoDataUrlForDocx(personalInfo.photo?.dataUrl);
  const isAcademic = templateId === "academic";
  const isExecutive = templateId === "executive";
  const isShadedHeader = templateId === "professional" || templateId === "graduate";

  const headerParagraphs: Paragraph[] = [];

  if (isExecutive) {
    headerParagraphs.push(
      new Paragraph({
        spacing: { before: 0, after: 100 },
        border: {
          top: {
            style: BorderStyle.SINGLE,
            size: 24,
            color: tokens.colors.primary,
          },
        },
        children: [],
      })
    );
  }

  if (isAcademic) {
    headerParagraphs.push(
      new Paragraph({
        alignment,
        spacing: { before: 0, after: 40 },
        children: [
          new TextRun({
            text: "CURRICULUM VITAE",
            font: tokens.bodyFont,
            size: 16,
            color: tokens.colors.muted,
          }),
        ],
      })
    );
  }

  if (personalInfo.fullName) {
    headerParagraphs.push(
      new Paragraph({
        heading: HeadingLevel.TITLE,
        alignment,
        shading: isShadedHeader
          ? { type: ShadingType.CLEAR, color: "auto", fill: tokens.colors.sidebar }
          : undefined,
        spacing: { before: 0, after: 40 },
        children: [
          new TextRun({
            text: personalInfo.fullName,
            bold: true,
            font: tokens.headingFont,
            size: tokens.nameSizeHp,
            color: tokens.colors.heading,
          }),
        ],
      })
    );
  }

  if (personalInfo.headline) {
    headerParagraphs.push(
      new Paragraph({
        alignment,
        shading: isShadedHeader
          ? { type: ShadingType.CLEAR, color: "auto", fill: tokens.colors.sidebar }
          : undefined,
        spacing: { before: 0, after: 60 },
        children: [
          new TextRun({
            text: isExecutive ? personalInfo.headline.toUpperCase() : personalInfo.headline,
            bold: !isClassicStyle && !isAcademic,
            italics: isAcademic,
            font: tokens.bodyFont,
            size: tokens.headlineSizeHp,
            color: isAcademic ? tokens.colors.body : tokens.colors.primary,
          }),
        ],
      })
    );
  }

  const contactRuns: Array<TextRun | ExternalHyperlink> = [];
  const pushSeparator = () => {
    if (contactRuns.length > 0) {
      contactRuns.push(
        new TextRun({
          text: templateId === "minimal" ? "  /  " : isClassicStyle || templateId === "tech" ? "  |  " : "  ·  ",
          font: tokens.bodyFont,
          size: tokens.metaSizeHp,
          color: tokens.colors.muted,
        })
      );
    }
  };

  const location = personalInfo.addressLine || personalInfo.locationLine;
  if (location) {
    contactRuns.push(
      new TextRun({
        text: location,
        font: templateId === "tech" ? "Consolas" : tokens.bodyFont,
        size: tokens.metaSizeHp,
        color: tokens.colors.muted,
      })
    );
  }

  if (personalInfo.email) {
    pushSeparator();
    contactRuns.push(
      createDocxHyperlink(personalInfo.email, `mailto:${personalInfo.email}`, tokens)
    );
  }

  if (personalInfo.phone) {
    pushSeparator();
    contactRuns.push(
      new TextRun({
        text: personalInfo.phone,
        font: templateId === "tech" ? "Consolas" : tokens.bodyFont,
        size: tokens.metaSizeHp,
        color: tokens.colors.muted,
      })
    );
  }

  if (contactRuns.length > 0) {
    headerParagraphs.push(
      new Paragraph({
        alignment,
        shading: isShadedHeader
          ? { type: ShadingType.CLEAR, color: "auto", fill: tokens.colors.sidebar }
          : undefined,
        spacing: { before: 0, after: 40 },
        children: contactRuns,
      })
    );
  }

  if (personalInfo.links.length > 0) {
    const linkRuns: Array<TextRun | ExternalHyperlink> = [];
    personalInfo.links.forEach((link, idx) => {
      if (idx > 0) {
        linkRuns.push(
          new TextRun({
            text: "  ·  ",
            font: tokens.bodyFont,
            size: tokens.metaSizeHp,
            color: tokens.colors.muted,
          })
        );
      }
      linkRuns.push(createDocxHyperlink(link.displayText, link.href, tokens));
    });

    headerParagraphs.push(
      new Paragraph({
        alignment,
        shading: isShadedHeader
          ? { type: ShadingType.CLEAR, color: "auto", fill: tokens.colors.sidebar }
          : undefined,
        spacing: { before: 0, after: 40 },
        children: linkRuns,
      })
    );
  }

  if (personalInfo.optionalDetails.length > 0) {
    headerParagraphs.push(
      new Paragraph({
        alignment,
        shading: isShadedHeader
          ? { type: ShadingType.CLEAR, color: "auto", fill: tokens.colors.sidebar }
          : undefined,
        spacing: { before: 0, after: 40 },
        children: [
          new TextRun({
            text: personalInfo.optionalDetails
              .map((d) => `${d.label}: ${d.value}`)
              .join("  ·  "),
            font: tokens.bodyFont,
            size: Math.max(16, tokens.metaSizeHp - 1),
            color: tokens.colors.muted,
          }),
        ],
      })
    );
  }

  if (decodedPhoto && !isCentered) {
    const photoColTwip = 1500;
    const textColTwip = tokens.contentWidthTwip - photoColTwip;

    const headerTable = new Table({
      width: { size: tokens.contentWidthTwip, type: WidthType.DXA },
      borders: NO_BORDERS,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: textColTwip, type: WidthType.DXA },
              borders: NO_BORDERS,
              shading: isShadedHeader
                ? { type: ShadingType.CLEAR, color: "auto", fill: tokens.colors.sidebar }
                : undefined,
              children:
                headerParagraphs.length > 0 ? headerParagraphs : [new Paragraph({ text: "" })],
            }),
            new TableCell({
              width: { size: photoColTwip, type: WidthType.DXA },
              borders: NO_BORDERS,
              shading: isShadedHeader
                ? { type: ShadingType.CLEAR, color: "auto", fill: tokens.colors.sidebar }
                : undefined,
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [
                    new ImageRun({
                      type: decodedPhoto.type,
                      data: decodedPhoto.data,
                      transformation: { width: 72, height: 72 },
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    });

    const dividerParagraph = new Paragraph({
      spacing: { before: 60, after: 120 },
      border: customization.layout.showDividers
        ? {
            bottom: {
              style: BorderStyle.SINGLE,
              size: isClassicStyle ? 12 : 6,
              color: tokens.colors.primary,
            },
          }
        : undefined,
      children: [],
    });

    return [headerTable, dividerParagraph];
  }

  if (decodedPhoto && isCentered) {
    headerParagraphs.unshift(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 80 },
        children: [
          new ImageRun({
            type: decodedPhoto.type,
            data: decodedPhoto.data,
            transformation: { width: 70, height: 70 },
          }),
        ],
      })
    );
  }

  if (customization.layout.showDividers && headerParagraphs.length > 0 && templateId !== "minimal") {
    headerParagraphs.push(
      new Paragraph({
        spacing: { before: 40, after: 120 },
        border: {
          bottom: {
            style: BorderStyle.SINGLE,
            size: isClassicStyle || isExecutive ? 12 : 6,
            color: tokens.colors.primary,
          },
        },
        children: [],
      })
    );
  }

  return headerParagraphs;
}

function buildTwoColumnBody(
  viewModel: NormalizedCVViewModel,
  tokens: ResolvedDocxTokens
): Array<Paragraph | Table> {
  const { personalInfo, sections, customization, templateId } = viewModel;
  const sidebarRatio = customization.layout.sidebarRatio;
  const sidebarWidthTwip = Math.round((tokens.contentWidthTwip * sidebarRatio) / 100);
  const mainWidthTwip = tokens.contentWidthTwip - sidebarWidthTwip;

  const sidebarSections: NormalizedSection[] = [];
  const mainSections: NormalizedSection[] = [];

  for (const sec of sections) {
    if (SIDEBAR_SECTION_SET.has(sec.key)) {
      sidebarSections.push(sec);
    } else {
      mainSections.push(sec);
    }
  }

  const sidebarChildren: Paragraph[] = [];
  const decodedPhoto = decodePhotoDataUrlForDocx(personalInfo.photo?.dataUrl);

  if (decodedPhoto) {
    sidebarChildren.push(
      new Paragraph({
        spacing: { before: 0, after: 100 },
        children: [
          new ImageRun({
            type: decodedPhoto.type,
            data: decodedPhoto.data,
            transformation: { width: 74, height: 74 },
          }),
        ],
      })
    );
  }

  if (personalInfo.fullName) {
    sidebarChildren.push(
      new Paragraph({
        heading: HeadingLevel.TITLE,
        spacing: { before: 0, after: 40 },
        children: [
          new TextRun({
            text: personalInfo.fullName,
            bold: true,
            font: tokens.headingFont,
            size: Math.max(32, tokens.nameSizeHp - 6),
            color: tokens.colors.heading,
          }),
        ],
      })
    );
  }

  if (personalInfo.headline) {
    sidebarChildren.push(
      new Paragraph({
        spacing: { before: 0, after: 100 },
        children: [
          new TextRun({
            text: personalInfo.headline,
            bold: true,
            font: tokens.bodyFont,
            size: Math.max(18, tokens.headlineSizeHp - 2),
            color: tokens.colors.primary,
          }),
        ],
      })
    );
  }

  const hasContact =
    Boolean(personalInfo.email) ||
    Boolean(personalInfo.phone) ||
    Boolean(personalInfo.locationLine) ||
    Boolean(personalInfo.addressLine) ||
    personalInfo.links.length > 0;

  if (hasContact) {
    sidebarChildren.push(
      new Paragraph({
        keepNext: true,
        spacing: { before: 120, after: 60 },
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1", space: 3 },
        },
        children: [
          new TextRun({
            text: "CONTACT",
            bold: true,
            font: tokens.headingFont,
            size: Math.max(17, tokens.sectionTitleSizeHp - 2),
            color: tokens.colors.primary,
          }),
        ],
      })
    );

    if (personalInfo.email) {
      sidebarChildren.push(
        new Paragraph({
          spacing: { before: 20, after: 30 },
          children: [
            createDocxHyperlink(personalInfo.email, `mailto:${personalInfo.email}`, tokens),
          ],
        })
      );
    }

    if (personalInfo.phone) {
      sidebarChildren.push(
        new Paragraph({
          spacing: { before: 0, after: 30 },
          children: [
            new TextRun({
              text: personalInfo.phone,
              font: tokens.bodyFont,
              size: tokens.metaSizeHp,
              color: tokens.colors.body,
            }),
          ],
        })
      );
    }

    const location = personalInfo.addressLine || personalInfo.locationLine;
    if (location) {
      sidebarChildren.push(
        new Paragraph({
          spacing: { before: 0, after: 30 },
          children: [
            new TextRun({
              text: location,
              font: tokens.bodyFont,
              size: tokens.metaSizeHp,
              color: tokens.colors.body,
            }),
          ],
        })
      );
    }

    for (const link of personalInfo.links) {
      sidebarChildren.push(
        new Paragraph({
          spacing: { before: 0, after: 30 },
          children: [createDocxHyperlink(link.displayText, link.href, tokens)],
        })
      );
    }

    for (const detail of personalInfo.optionalDetails) {
      sidebarChildren.push(
        new Paragraph({
          spacing: { before: 20, after: 20 },
          children: [
            new TextRun({
              text: `${detail.label}: ${detail.value}`,
              font: tokens.bodyFont,
              size: Math.max(16, tokens.metaSizeHp - 1),
              color: tokens.colors.muted,
            }),
          ],
        })
      );
    }
  }

  sidebarSections.forEach((section) => {
    sidebarChildren.push(
      ...buildDocxSectionParagraphs(section, {
        templateId,
        customization,
        tokens,
        rightTabPositionTwip: Math.max(1800, sidebarWidthTwip - 320),
        isClassicStyle: false,
        isSidebarColumn: true,
        isFirstSection: false,
      })
    );
  });

  const mainChildren: Paragraph[] = [];
  mainSections.forEach((section, idx) => {
    mainChildren.push(
      ...buildDocxSectionParagraphs(section, {
        templateId,
        customization,
        tokens,
        rightTabPositionTwip: Math.max(3600, mainWidthTwip - 360),
        isClassicStyle: false,
        isSidebarColumn: false,
        isFirstSection: idx === 0,
      })
    );
  });

  const layoutTable = new Table({
    width: { size: tokens.contentWidthTwip, type: WidthType.DXA },
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: sidebarWidthTwip, type: WidthType.DXA },
            borders: NO_BORDERS,
            shading: {
              type: ShadingType.CLEAR,
              color: "auto",
              fill: tokens.colors.sidebar,
            },
            margins: { top: 180, bottom: 180, left: 180, right: 180 },
            children:
              sidebarChildren.length > 0 ? sidebarChildren : [new Paragraph({ text: "" })],
          }),
          new TableCell({
            width: { size: mainWidthTwip, type: WidthType.DXA },
            borders: NO_BORDERS,
            margins: { top: 120, bottom: 120, left: 260, right: 60 },
            children: mainChildren.length > 0 ? mainChildren : [new Paragraph({ text: "" })],
          }),
        ],
      }),
    ],
  });

  return [layoutTable];
}

export function buildCVDocxDocument(
  cvDocument: CVDocument,
  layoutPreference: DocxLayoutPreference = "template-default"
): Document {
  const viewModel = buildNormalizedCV(cvDocument);
  const tokens = resolveDocxTokens(viewModel.customization);
  const templateDef = getTemplateDefinition(viewModel.templateId);

  const useTwoColumn =
    layoutPreference === "two-column" ||
    (layoutPreference === "template-default" && templateDef.layout === "two-column");

  const isClassicStyle =
    viewModel.templateId === "classic" ||
    viewModel.templateId === "academic" ||
    viewModel.templateId === "minimal";

  const children: Array<Paragraph | Table> = useTwoColumn
    ? buildTwoColumnBody(viewModel, tokens)
    : [
        ...buildSingleColumnHeader(viewModel, tokens, isClassicStyle),
        ...viewModel.sections.flatMap((section, idx) =>
          buildDocxSectionParagraphs(section, {
            templateId: viewModel.templateId,
            customization: viewModel.customization,
            tokens,
            rightTabPositionTwip: tokens.contentWidthTwip,
            isClassicStyle,
            isSidebarColumn: false,
            isFirstSection: idx === 0,
          })
        ),
      ];

  if (children.length === 0) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: "TNV Resume — Blank CV Document",
            font: tokens.bodyFont,
            size: tokens.bodySizeHp,
            color: tokens.colors.muted,
          }),
        ],
      })
    );
  }

  return new Document({
    title: viewModel.personalInfo.fullName
      ? `${viewModel.personalInfo.fullName} — CV`
      : "TNV Resume CV",
    creator: "TNV Resume",
    description: "Editable Word CV exported locally by TNV Resume",
    sections: [
      {
        properties: {
          page: {
            size: {
              width: tokens.pageWidthTwip,
              height: tokens.pageHeightTwip,
            },
            margin: {
              top: tokens.marginTwip,
              right: tokens.marginTwip,
              bottom: tokens.marginTwip,
              left: tokens.marginTwip,
            },
          },
        },
        children,
      },
    ],
  });
}

export async function generateCVDocxBlob(
  cvDocument: CVDocument,
  layoutPreference: DocxLayoutPreference = "template-default"
): Promise<GeneratedDocxBlobResult> {
  const doc = buildCVDocxDocument(cvDocument, layoutPreference);
  const blob = await Packer.toBlob(doc);
  const filename = sanitizeFilename(cvDocument.personalInfo.fullName, "docx", "CV");
  return { blob, filename };
}

export async function downloadCVDocx(
  cvDocument: CVDocument,
  layoutPreference: DocxLayoutPreference = "template-default"
): Promise<{ filename: string }> {
  const { blob, filename } = await generateCVDocxBlob(cvDocument, layoutPreference);
  const objectUrl = URL.createObjectURL(blob);

  try {
    const anchor = window.document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = filename;
    anchor.rel = "noopener";
    window.document.body.appendChild(anchor);
    anchor.click();
    window.document.body.removeChild(anchor);
  } finally {
    window.setTimeout(() => {
      URL.revokeObjectURL(objectUrl);
    }, 1000);
  }

  return { filename };
}

/**
 * Generates a real .docx Buffer in Node.js (used by automated Vitest ZIP & OOXML tests).
 */
export async function generateCVDocxBuffer(
  cvDocument: CVDocument,
  layoutPreference: DocxLayoutPreference = "template-default"
): Promise<GeneratedDocxBufferResult> {
  const doc = buildCVDocxDocument(cvDocument, layoutPreference);
  const buffer = await Packer.toBuffer(doc);
  const filename = sanitizeFilename(cvDocument.personalInfo.fullName, "docx", "CV");
  return { buffer, filename };
}