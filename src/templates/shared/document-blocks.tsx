import { Globe, Mail, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import type * as React from "react";
import type {
  CVCustomization,
  NormalizedCVViewModel,
  NormalizedSection,
  SkillProficiency,
  TemplateId,
} from "@/features/cv/types/cv";
import { CREATIVE_SIDEBAR_SECTIONS } from "@/templates/registry";
import {
  resolveHtmlTokens,
  type ResolvedHtmlTokens,
} from "@/templates/shared/template-tokens";

export interface DocumentBlock {
  id: string;
  spaceBefore: number;
  keepWithNext: boolean;
  render: () => React.ReactNode;
}

export interface DocumentBlockPlan {
  layout: "single-column" | "two-column";
  singleBlocks: DocumentBlock[];
  sidebarBlocks: DocumentBlock[];
  mainBlocks: DocumentBlock[];
}

type BlockVisualVariant =
  | Exclude<TemplateId, "creative">
  | "creative-main"
  | "creative-sidebar";

const SIDEBAR_SECTION_SET = new Set<string>(CREATIVE_SIDEBAR_SECTIONS);

const PROFICIENCY_LABELS: Record<SkillProficiency, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  expert: "Expert",
};

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CV";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "";
  return `${first}${last}`.toUpperCase();
}

function BulletLine({
  text,
  tokens,
  accentColor,
}: {
  text: string;
  tokens: ResolvedHtmlTokens;
  accentColor: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <span aria-hidden="true" className="shrink-0 select-none" style={{ color: accentColor }}>
        {tokens.bulletGlyph}
      </span>
      <span className="min-w-0 flex-1">{text}</span>
    </div>
  );
}

function renderSingleHeader(
  viewModel: NormalizedCVViewModel,
  tokens: ResolvedHtmlTokens,
  variant: Exclude<TemplateId, "creative">
): React.ReactNode {
  const { personalInfo, customization } = viewModel;
  const { colors, layout } = customization;
  const isCentered = layout.headerAlignment === "center";
  const contactTextItems = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.addressLine || personalInfo.locationLine,
  ].filter(Boolean);

  if (variant === "classic") {
    const classicContact: Array<{ id: string; text: string; icon: "email" | "phone" | "location" }> =
      [];
    if (personalInfo.addressLine || personalInfo.locationLine) {
      classicContact.push({
        id: "location",
        text: personalInfo.addressLine || personalInfo.locationLine,
        icon: "location",
      });
    }
    if (personalInfo.email) {
      classicContact.push({ id: "email", text: personalInfo.email, icon: "email" });
    }
    if (personalInfo.phone) {
      classicContact.push({ id: "phone", text: personalInfo.phone, icon: "phone" });
    }

    return (
      <div>
        <header
          className={isCentered ? "text-center" : "text-left"}
          style={{
            paddingBottom: "16px",
            borderBottom: layout.showDividers ? `2px solid ${colors.primary}` : "none",
          }}
        >
          {personalInfo.fullName ? (
            <h1
              style={{
                fontFamily: tokens.headingFont,
                fontSize: `${tokens.nameSizePx}px`,
                fontWeight: tokens.headingWeight,
                color: colors.heading,
                letterSpacing: "-0.01em",
                lineHeight: 1.18,
              }}
            >
              {personalInfo.fullName}
            </h1>
          ) : null}

          {personalInfo.headline ? (
            <p
              className="mt-1 font-medium"
              style={{ fontSize: `${tokens.headlineSizePx}px`, color: colors.primary }}
            >
              {personalInfo.headline}
            </p>
          ) : null}

          {classicContact.length > 0 ? (
            <div
              className={
                isCentered
                  ? "mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1"
                  : "mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1"
              }
              style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}
            >
              {classicContact.map((item, idx) => (
                <span key={item.id} className="inline-flex items-center gap-1.5">
                  {idx > 0 ? <span aria-hidden="true">|</span> : null}
                  {layout.showIcons ? (
                    item.icon === "email" ? (
                      <Mail className="h-3 w-3" aria-hidden="true" />
                    ) : item.icon === "phone" ? (
                      <Phone className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                    )
                  ) : null}
                  <span>{item.text}</span>
                </span>
              ))}
            </div>
          ) : null}

          {personalInfo.links.length > 0 ? (
            <div
              className={
                isCentered
                  ? "mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1"
                  : "mt-1 flex flex-wrap items-center gap-x-3 gap-y-1"
              }
              style={{ fontSize: `${tokens.metaSizePx}px` }}
            >
              {personalInfo.links.map((link, idx) => (
                <span key={link.id} className="inline-flex items-center gap-1.5">
                  {idx > 0 ? (
                    <span style={{ color: colors.muted }} aria-hidden="true">
                      ·
                    </span>
                  ) : null}
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-black/20 underline-offset-2"
                    style={{ color: colors.primary }}
                  >
                    {link.displayText}
                  </a>
                </span>
              ))}
            </div>
          ) : null}

          {personalInfo.optionalDetails.length > 0 ? (
            <p className="mt-1.5" style={{ fontSize: `${tokens.metaSizePx - 0.5}px`, color: colors.muted }}>
              {personalInfo.optionalDetails.map((d) => `${d.label}: ${d.value}`).join("  ·  ")}
            </p>
          ) : null}
        </header>

        {layout.showDividers ? (
          <div
            className="mt-0.5 h-px w-full opacity-40"
            style={{ backgroundColor: colors.primary }}
            aria-hidden="true"
          />
        ) : null}
      </div>
    );
  }

  if (variant === "minimal") {
    return (
      <header className={isCentered ? "pb-3 text-center" : "pb-3 text-left"}>
        {personalInfo.fullName ? (
          <h1
            style={{
              fontFamily: tokens.headingFont,
              fontSize: `${tokens.nameSizePx}px`,
              fontWeight: 600,
              color: colors.heading,
              letterSpacing: "-0.02em",
              lineHeight: 1.15,
            }}
          >
            {personalInfo.fullName}
          </h1>
        ) : null}
        {personalInfo.headline ? (
          <p className="mt-1" style={{ fontSize: `${tokens.headlineSizePx}px`, color: colors.muted }}>
            {personalInfo.headline}
          </p>
        ) : null}
        {contactTextItems.length > 0 || personalInfo.links.length > 0 ? (
          <div
            className={
              isCentered
                ? "mt-2 flex flex-wrap justify-center gap-x-2.5 gap-y-1"
                : "mt-2 flex flex-wrap gap-x-2.5 gap-y-1"
            }
            style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}
          >
            {contactTextItems.map((item, idx) => (
              <span key={item} className="inline-flex items-center gap-2.5">
                {idx > 0 ? <span aria-hidden="true">/</span> : null}
                <span>{item}</span>
              </span>
            ))}
            {personalInfo.links.map((link) => (
              <span key={link.id} className="inline-flex items-center gap-2.5">
                {contactTextItems.length > 0 ? <span aria-hidden="true">/</span> : null}
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-black/25 underline-offset-2"
                  style={{ color: colors.heading }}
                >
                  {link.displayText}
                </a>
              </span>
            ))}
          </div>
        ) : null}
        {personalInfo.optionalDetails.length > 0 ? (
          <p className="mt-1" style={{ fontSize: `${tokens.metaSizePx - 0.5}px`, color: colors.muted }}>
            {personalInfo.optionalDetails.map((d) => `${d.label}: ${d.value}`).join("  /  ")}
          </p>
        ) : null}
      </header>
    );
  }

  if (variant === "executive") {
    return (
      <div>
        <div
          className="mb-4 h-1.5 w-full rounded-xs"
          style={{ backgroundColor: colors.primary }}
          aria-hidden="true"
        />
        <header
          className={
            isCentered
              ? "flex flex-col items-center pb-4 text-center"
              : "flex items-end justify-between gap-6 pb-4"
          }
          style={{
            borderBottom: layout.showDividers ? `1.5px solid ${colors.primary}` : "none",
          }}
        >
          <div className="min-w-0 flex-1">
            {personalInfo.fullName ? (
              <h1
                style={{
                  fontFamily: tokens.headingFont,
                  fontSize: `${tokens.nameSizePx + 2}px`,
                  fontWeight: tokens.headingWeight,
                  color: colors.heading,
                  lineHeight: 1.12,
                }}
              >
                {personalInfo.fullName}
              </h1>
            ) : null}
            {personalInfo.headline ? (
              <p
                className="mt-1 font-medium uppercase tracking-[0.08em]"
                style={{ fontSize: `${tokens.metaSizePx + 0.5}px`, color: colors.primary }}
              >
                {personalInfo.headline}
              </p>
            ) : null}
          </div>

          <div
            className={
              isCentered
                ? "mt-2.5 flex flex-wrap justify-center gap-x-3 gap-y-1"
                : "shrink-0 space-y-0.5 text-right"
            }
            style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}
          >
            {personalInfo.email ? <p>{personalInfo.email}</p> : null}
            {personalInfo.phone ? <p>{personalInfo.phone}</p> : null}
            {personalInfo.addressLine || personalInfo.locationLine ? (
              <p>{personalInfo.addressLine || personalInfo.locationLine}</p>
            ) : null}
            {personalInfo.links.length > 0 ? (
              <div
                className={
                  isCentered
                    ? "flex flex-wrap justify-center gap-x-2.5"
                    : "flex flex-wrap justify-end gap-x-2.5"
                }
              >
                {personalInfo.links.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-black/20 underline-offset-2"
                    style={{ color: colors.primary }}
                  >
                    {link.displayText}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </header>
      </div>
    );
  }

  if (variant === "tech") {
    const primaryRepoLink =
      personalInfo.links.find((l) => l.kind === "github") ??
      personalInfo.links.find((l) => l.kind === "portfolio") ??
      personalInfo.links[0] ??
      null;
    const secondaryLinks = personalInfo.links.filter((l) => l.id !== primaryRepoLink?.id);

    return (
      <header
        className={
          isCentered
            ? "flex flex-col items-center pb-4 text-center"
            : "flex items-start justify-between gap-5 pb-4"
        }
        style={{
          borderBottom: layout.showDividers ? "1px solid #E2E8F0" : "none",
        }}
      >
        <div className="min-w-0 flex-1">
          <div
            className={
              isCentered
                ? "flex flex-col items-center gap-1.5"
                : "flex flex-wrap items-baseline justify-between gap-3"
            }
          >
            {personalInfo.fullName ? (
              <h1
                style={{
                  fontFamily: tokens.headingFont,
                  fontSize: `${tokens.nameSizePx}px`,
                  fontWeight: tokens.headingWeight,
                  color: colors.heading,
                  letterSpacing: "-0.025em",
                  lineHeight: 1.12,
                }}
              >
                {personalInfo.fullName}
              </h1>
            ) : null}

            {primaryRepoLink ? (
              <a
                href={primaryRepoLink.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded px-2.5 py-0.5 font-medium text-white no-underline"
                style={{
                  backgroundColor: colors.primary,
                  fontFamily: tokens.monoFont,
                  fontSize: `${tokens.metaSizePx - 1}px`,
                }}
              >
                {primaryRepoLink.displayText}
              </a>
            ) : null}
          </div>

          {personalInfo.headline ? (
            <p
              className="mt-1 font-semibold"
              style={{ fontSize: `${tokens.headlineSizePx}px`, color: colors.primary }}
            >
              {personalInfo.headline}
            </p>
          ) : null}

          {contactTextItems.length > 0 || secondaryLinks.length > 0 ? (
            <div
              className={
                isCentered
                  ? "mt-2 flex flex-wrap justify-center gap-x-2.5 gap-y-1"
                  : "mt-2 flex flex-wrap gap-x-2.5 gap-y-1"
              }
              style={{
                fontFamily: tokens.monoFont,
                fontSize: `${tokens.metaSizePx - 0.8}px`,
                color: colors.muted,
              }}
            >
              {contactTextItems.map((item, idx) => (
                <span key={item} className="inline-flex items-center gap-2.5">
                  {idx > 0 ? <span aria-hidden="true">|</span> : null}
                  <span>{item}</span>
                </span>
              ))}
              {secondaryLinks.map((link) => (
                <span key={link.id} className="inline-flex items-center gap-2.5">
                  {contactTextItems.length > 0 ? <span aria-hidden="true">|</span> : null}
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-black/20 underline-offset-2"
                    style={{ color: colors.primary }}
                  >
                    {link.displayText}
                  </a>
                </span>
              ))}
            </div>
          ) : null}
        </div>

        {personalInfo.photo ? (
          <Image
            src={personalInfo.photo.dataUrl}
            alt={personalInfo.photo.alt}
            width={72}
            height={72}
            unoptimized
            className={
              personalInfo.photo.shape === "circle"
                ? "h-18 w-18 shrink-0 rounded-full border object-cover"
                : personalInfo.photo.shape === "rounded"
                  ? "h-18 w-18 shrink-0 rounded-lg border object-cover"
                  : "h-18 w-18 shrink-0 rounded-none border object-cover"
            }
          />
        ) : null}
      </header>
    );
  }

  if (variant === "academic") {
    return (
      <header
        className={isCentered ? "pb-4 text-center" : "pb-4 text-left"}
        style={{
          borderBottom: layout.showDividers ? `1.5px solid ${colors.heading}` : "none",
        }}
      >
        <p
          className="mb-1 uppercase tracking-[0.2em]"
          style={{ fontSize: `${tokens.metaSizePx - 1.5}px`, color: colors.muted }}
        >
          Curriculum Vitae
        </p>
        {personalInfo.fullName ? (
          <h1
            style={{
              fontFamily: tokens.headingFont,
              fontSize: `${tokens.nameSizePx}px`,
              fontWeight: tokens.headingWeight,
              color: colors.heading,
              lineHeight: 1.18,
            }}
          >
            {personalInfo.fullName}
          </h1>
        ) : null}
        {personalInfo.headline ? (
          <p className="mt-1 italic" style={{ fontSize: `${tokens.headlineSizePx}px`, color: colors.body }}>
            {personalInfo.headline}
          </p>
        ) : null}
        {contactTextItems.length > 0 ? (
          <p className="mt-2" style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}>
            {contactTextItems.join("  ·  ")}
          </p>
        ) : null}
        {personalInfo.links.length > 0 ? (
          <div
            className={
              isCentered
                ? "mt-1 flex flex-wrap justify-center gap-x-3"
                : "mt-1 flex flex-wrap gap-x-3"
            }
            style={{ fontSize: `${tokens.metaSizePx}px` }}
          >
            {personalInfo.links.map((link) => (
              <a
                key={link.id}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-black/25 underline-offset-2"
                style={{ color: colors.primary }}
              >
                {link.displayText}
              </a>
            ))}
          </div>
        ) : null}
      </header>
    );
  }

  if (variant === "graduate") {
    return (
      <header
        className={
          isCentered
            ? "flex flex-col items-center rounded-sm border-t-4 px-5 py-4 text-center"
            : "flex items-center justify-between gap-5 rounded-sm border-l-4 px-5 py-4"
        }
        style={{
          borderColor: colors.primary,
          backgroundColor: colors.sidebar,
        }}
      >
        <div className="min-w-0 flex-1">
          {personalInfo.fullName ? (
            <h1
              style={{
                fontFamily: tokens.headingFont,
                fontSize: `${tokens.nameSizePx}px`,
                fontWeight: tokens.headingWeight,
                color: colors.heading,
                lineHeight: 1.14,
              }}
            >
              {personalInfo.fullName}
            </h1>
          ) : null}
          {personalInfo.headline ? (
            <p className="mt-1 font-semibold" style={{ fontSize: `${tokens.headlineSizePx}px`, color: colors.primary }}>
              {personalInfo.headline}
            </p>
          ) : null}
          {contactTextItems.length > 0 ? (
            <p className="mt-2" style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}>
              {contactTextItems.join("  ·  ")}
            </p>
          ) : null}
          {personalInfo.links.length > 0 ? (
            <div
              className={
                isCentered
                  ? "mt-2 flex flex-wrap justify-center gap-1.5"
                  : "mt-2 flex flex-wrap gap-1.5"
              }
            >
              {personalInfo.links.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border bg-white px-2.5 py-0.5 font-medium no-underline"
                  style={{
                    fontSize: `${tokens.metaSizePx - 1}px`,
                    color: colors.primary,
                    borderColor: `${colors.primary}30`,
                  }}
                >
                  <span>{link.displayText}</span>
                </a>
              ))}
            </div>
          ) : null}
        </div>

        {personalInfo.photo ? (
          <Image
            src={personalInfo.photo.dataUrl}
            alt={personalInfo.photo.alt}
            width={76}
            height={76}
            unoptimized
            className={
              personalInfo.photo.shape === "circle"
                ? "h-19 w-19 shrink-0 rounded-full border-2 border-white object-cover"
                : personalInfo.photo.shape === "rounded"
                  ? "h-19 w-19 shrink-0 rounded-xl border-2 border-white object-cover"
                  : "h-19 w-19 shrink-0 rounded-none border-2 border-white object-cover"
            }
          />
        ) : null}
      </header>
    );
  }

  if (variant === "professional") {
    return (
      <header
        className={
          isCentered
            ? "flex flex-col items-center rounded-sm px-5 py-4 text-center"
            : "flex items-center justify-between gap-6 rounded-sm px-5 py-4"
        }
        style={{
          backgroundColor: colors.sidebar,
          borderBottom: `2.5px solid ${colors.primary}`,
        }}
      >
        <div className="min-w-0 flex-1">
          {personalInfo.fullName ? (
            <h1
              style={{
                fontFamily: tokens.headingFont,
                fontSize: `${tokens.nameSizePx + 1}px`,
                fontWeight: tokens.headingWeight,
                color: colors.heading,
                lineHeight: 1.14,
              }}
            >
              {personalInfo.fullName}
            </h1>
          ) : null}
          {personalInfo.headline ? (
            <p className="mt-1 font-semibold" style={{ fontSize: `${tokens.headlineSizePx}px`, color: colors.primary }}>
              {personalInfo.headline}
            </p>
          ) : null}
          {contactTextItems.length > 0 ? (
            <p className="mt-2.5" style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}>
              {contactTextItems.join("  ·  ")}
            </p>
          ) : null}
          {personalInfo.links.length > 0 ? (
            <div
              className={
                isCentered
                  ? "mt-1 flex flex-wrap justify-center gap-x-3"
                  : "mt-1 flex flex-wrap gap-x-3"
              }
              style={{ fontSize: `${tokens.metaSizePx}px` }}
            >
              {personalInfo.links.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium underline decoration-black/20 underline-offset-2"
                  style={{ color: colors.primary }}
                >
                  {link.displayText}
                </a>
              ))}
            </div>
          ) : null}
        </div>

        {personalInfo.photo ? (
          <Image
            src={personalInfo.photo.dataUrl}
            alt={personalInfo.photo.alt}
            width={78}
            height={78}
            unoptimized
            className={
              personalInfo.photo.shape === "circle"
                ? "h-19 w-19 shrink-0 rounded-full border-2 border-white object-cover"
                : personalInfo.photo.shape === "rounded"
                  ? "h-19 w-19 shrink-0 rounded-xl border-2 border-white object-cover"
                  : "h-19 w-19 shrink-0 rounded-none border-2 border-white object-cover"
            }
          />
        ) : null}
      </header>
    );
  }

  if (variant === "compact") {
    return (
      <header
        className={
          isCentered
            ? "flex flex-col items-center pb-2.5 text-center"
            : "flex items-baseline justify-between gap-4 pb-2.5"
        }
        style={{
          borderBottom: layout.showDividers ? `1.5px solid ${colors.primary}` : "none",
        }}
      >
        <div className="min-w-0">
          <div
            className={
              isCentered
                ? "flex flex-wrap items-baseline justify-center gap-x-2"
                : "flex flex-wrap items-baseline gap-x-2"
            }
          >
            {personalInfo.fullName ? (
              <h1
                style={{
                  fontFamily: tokens.headingFont,
                  fontSize: `${Math.max(21, tokens.nameSizePx - 3)}px`,
                  fontWeight: tokens.headingWeight,
                  color: colors.heading,
                  lineHeight: 1.12,
                }}
              >
                {personalInfo.fullName}
              </h1>
            ) : null}
            {personalInfo.headline ? (
              <span className="font-medium" style={{ fontSize: `${tokens.bodySizePx}px`, color: colors.primary }}>
                {personalInfo.headline}
              </span>
            ) : null}
          </div>
        </div>

        <div
          className={
            isCentered
              ? "mt-1 flex flex-wrap justify-center gap-x-2"
              : "shrink-0 text-right"
          }
          style={{ fontSize: `${tokens.metaSizePx - 0.3}px`, color: colors.muted }}
        >
          {contactTextItems.length > 0 ? <p>{contactTextItems.join(" · ")}</p> : null}
          {personalInfo.links.length > 0 ? (
            <div
              className={
                isCentered
                  ? "flex flex-wrap justify-center gap-x-2"
                  : "flex flex-wrap justify-end gap-x-2"
              }
            >
              {personalInfo.links.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-black/20 underline-offset-2"
                  style={{ color: colors.primary }}
                >
                  {link.displayText}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </header>
    );
  }

  // Modern header
  return (
    <header
      className={
        isCentered
          ? "flex flex-col items-center text-center"
          : "flex items-start justify-between gap-6"
      }
      style={{
        paddingBottom: "18px",
        borderBottom: layout.showDividers ? "1px solid #E5E7EB" : "none",
      }}
    >
      <div className="min-w-0 flex-1">
        {personalInfo.fullName ? (
          <h1
            style={{
              fontFamily: tokens.headingFont,
              fontSize: `${tokens.nameSizePx + 1}px`,
              fontWeight: tokens.headingWeight,
              color: colors.heading,
              letterSpacing: "-0.025em",
              lineHeight: 1.12,
            }}
          >
            {personalInfo.fullName}
          </h1>
        ) : null}

        {personalInfo.headline ? (
          <p
            className="mt-1 font-semibold"
            style={{ fontSize: `${tokens.headlineSizePx}px`, color: colors.primary }}
          >
            {personalInfo.headline}
          </p>
        ) : null}

        <div
          className={
            isCentered
              ? "mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5"
              : "mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5"
          }
          style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}
        >
          {personalInfo.email ? (
            <span className="inline-flex items-center gap-1.5">
              {layout.showIcons ? (
                <Mail className="h-3.5 w-3.5" style={{ color: colors.primary }} aria-hidden="true" />
              ) : null}
              <span>{personalInfo.email}</span>
            </span>
          ) : null}
          {personalInfo.phone ? (
            <span className="inline-flex items-center gap-1.5">
              {layout.showIcons ? (
                <Phone className="h-3.5 w-3.5" style={{ color: colors.primary }} aria-hidden="true" />
              ) : null}
              <span>{personalInfo.phone}</span>
            </span>
          ) : null}
          {personalInfo.addressLine || personalInfo.locationLine ? (
            <span className="inline-flex items-center gap-1.5">
              {layout.showIcons ? (
                <MapPin className="h-3.5 w-3.5" style={{ color: colors.primary }} aria-hidden="true" />
              ) : null}
              <span>{personalInfo.addressLine || personalInfo.locationLine}</span>
            </span>
          ) : null}
          {personalInfo.links.map((link) => (
            <a
              key={link.id}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium hover:underline"
              style={{ color: colors.primary }}
            >
              {layout.showIcons ? <Globe className="h-3.5 w-3.5" aria-hidden="true" /> : null}
              <span>{link.displayText}</span>
            </a>
          ))}
        </div>

        {personalInfo.optionalDetails.length > 0 ? (
          <div
            className={
              isCentered
                ? "mt-2 flex flex-wrap justify-center gap-x-4"
                : "mt-2 flex flex-wrap gap-x-4"
            }
            style={{ fontSize: `${tokens.metaSizePx - 0.5}px`, color: colors.muted }}
          >
            {personalInfo.optionalDetails.map((detail) => (
              <span key={detail.label}>
                <strong>{detail.label}:</strong> {detail.value}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      {personalInfo.photo ? (
        <Image
          src={personalInfo.photo.dataUrl}
          alt={personalInfo.photo.alt}
          width={82}
          height={82}
          unoptimized
          className={
            personalInfo.photo.shape === "circle"
              ? "h-20 w-20 shrink-0 rounded-full border-2 object-cover"
              : personalInfo.photo.shape === "rounded"
                ? "h-20 w-20 shrink-0 rounded-xl border-2 object-cover"
                : "h-20 w-20 shrink-0 rounded-none border-2 object-cover"
          }
          style={{ borderColor: `${colors.primary}30` }}
        />
      ) : null}
    </header>
  );
}

function renderSectionHeading(
  title: string,
  customization: CVCustomization,
  tokens: ResolvedHtmlTokens,
  variant: BlockVisualVariant
): React.ReactNode {
  const { colors, layout } = customization;

  if (variant === "minimal") {
    return (
      <div
        style={{
          paddingTop: layout.showDividers ? "10px" : "0px",
          borderTop: layout.showDividers ? "1px solid #E5E7EB" : "none",
        }}
      >
        <h2
          className="uppercase tracking-[0.16em]"
          style={{
            fontFamily: tokens.headingFont,
            fontSize: `${Math.max(10.5, tokens.sectionTitleSizePx - 0.5)}px`,
            fontWeight: 600,
            color: colors.muted,
          }}
        >
          {title}
        </h2>
      </div>
    );
  }

  if (variant === "tech") {
    return (
      <div className="flex items-center gap-2.5">
        <h2
          className="uppercase tracking-[0.08em]"
          style={{
            fontFamily: tokens.monoFont,
            fontSize: `${tokens.sectionTitleSizePx}px`,
            fontWeight: 600,
            color: colors.primary,
          }}
        >
          {`// ${title}`}
        </h2>
        {layout.showDividers ? <span className="h-px flex-1 bg-[#E2E8F0]" aria-hidden="true" /> : null}
      </div>
    );
  }

  if (variant === "executive") {
    return (
      <h2
        className="uppercase tracking-[0.13em]"
        style={{
          fontFamily: tokens.headingFont,
          fontSize: `${tokens.sectionTitleSizePx + 0.5}px`,
          fontWeight: tokens.headingWeight,
          color: colors.heading,
          paddingBottom: layout.showDividers ? "4px" : "0px",
          borderBottom: layout.showDividers ? `1px solid ${colors.primary}` : "none",
        }}
      >
        {title}
      </h2>
    );
  }

  if (variant === "academic") {
    return (
      <h2
        className="uppercase tracking-[0.14em]"
        style={{
          fontFamily: tokens.headingFont,
          fontSize: `${tokens.sectionTitleSizePx}px`,
          fontWeight: tokens.headingWeight,
          color: colors.heading,
          paddingBottom: layout.showDividers ? "4px" : "0px",
          borderBottom: layout.showDividers ? `1px solid ${colors.heading}` : "none",
        }}
      >
        {title}
      </h2>
    );
  }

  if (variant === "graduate") {
    return (
      <h2
        className="uppercase tracking-[0.1em]"
        style={{
          fontFamily: tokens.headingFont,
          fontSize: `${tokens.sectionTitleSizePx}px`,
          fontWeight: 700,
          color: colors.primary,
          paddingBottom: layout.showDividers ? "4px" : "0px",
          borderBottom: layout.showDividers ? `1.5px solid ${colors.primary}` : "none",
        }}
      >
        {title}
      </h2>
    );
  }

  if (variant === "professional") {
    return (
      <div
        className="border-l-[3px] px-2.5 py-1"
        style={{
          backgroundColor: colors.sidebar,
          borderColor: colors.primary,
        }}
      >
        <h2
          className="uppercase tracking-[0.1em]"
          style={{
            fontFamily: tokens.headingFont,
            fontSize: `${tokens.sectionTitleSizePx}px`,
            fontWeight: tokens.headingWeight,
            color: colors.heading,
          }}
        >
          {title}
        </h2>
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <h2
        className="uppercase tracking-[0.1em]"
        style={{
          fontFamily: tokens.headingFont,
          fontSize: `${Math.max(11, tokens.sectionTitleSizePx - 0.5)}px`,
          fontWeight: 700,
          color: colors.primary,
          paddingBottom: layout.showDividers ? "2px" : "0px",
          borderBottom: layout.showDividers ? `1px solid ${colors.primary}` : "none",
        }}
      >
        {title}
      </h2>
    );
  }

  if (variant === "classic") {
    return (
      <h2
        className="uppercase tracking-[0.12em]"
        style={{
          fontFamily: tokens.headingFont,
          fontSize: `${tokens.sectionTitleSizePx}px`,
          fontWeight: tokens.headingWeight,
          color: colors.primary,
          paddingBottom: layout.showDividers ? "4px" : "0px",
          borderBottom: layout.showDividers ? "1px solid #D1D5DB" : "none",
        }}
      >
        {title}
      </h2>
    );
  }

  if (variant === "creative-sidebar") {
    return (
      <div className="border-t border-black/10 pt-3.5">
        <h2
          className="uppercase tracking-[0.12em]"
          style={{
            fontFamily: tokens.headingFont,
            fontSize: `${tokens.sectionTitleSizePx - 1}px`,
            fontWeight: tokens.headingWeight,
            color: colors.primary,
          }}
        >
          {title}
        </h2>
      </div>
    );
  }

  if (variant === "creative-main") {
    return (
      <div className="flex items-center gap-2">
        <h2
          className="uppercase tracking-[0.11em]"
          style={{
            fontFamily: tokens.headingFont,
            fontSize: `${tokens.sectionTitleSizePx}px`,
            fontWeight: tokens.headingWeight,
            color: colors.primary,
          }}
        >
          {title}
        </h2>
        {layout.showDividers ? (
          <span
            className="h-px flex-1"
            style={{ backgroundColor: `${colors.primary}28` }}
            aria-hidden="true"
          />
        ) : null}
      </div>
    );
  }

  // Modern section heading
  return (
    <div className="flex items-center gap-2.5">
      <span
        className="h-4 w-1 shrink-0 rounded-full"
        style={{ backgroundColor: colors.primary }}
        aria-hidden="true"
      />
      <h2
        className="uppercase tracking-[0.09em]"
        style={{
          fontFamily: tokens.headingFont,
          fontSize: `${tokens.sectionTitleSizePx}px`,
          fontWeight: tokens.headingWeight,
          color: colors.heading,
        }}
      >
        {title}
      </h2>
      {layout.showDividers ? <span className="h-px flex-1 bg-[#E5E7EB]" aria-hidden="true" /> : null}
    </div>
  );
}

/**
 * Decomposes any NormalizedSection into atomic measurable blocks matching all 10 template variants.
 */
function buildBlocksForSection(
  section: NormalizedSection,
  customization: CVCustomization,
  tokens: ResolvedHtmlTokens,
  variant: BlockVisualVariant,
  sectionSpaceBefore: number
): DocumentBlock[] {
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
  const afterHeadingGap = isCompact ? 6 : isSidebar ? 8 : 10;
  const entryGap = isCompact ? Math.max(7, tokens.itemGapPx - 3) : tokens.itemGapPx;

  const blocks: DocumentBlock[] = [
    {
      id: `sec-head:${section.key}`,
      spaceBefore: sectionSpaceBefore,
      keepWithNext: true,
      render: () => renderSectionHeading(section.title, customization, tokens, variant),
    },
  ];

  const pushEntryWithBullets = (
    blockPrefix: string,
    index: number,
    highlights: readonly string[],
    renderHeaderAndDesc: (inlineBullets: readonly string[]) => React.ReactNode
  ) => {
    const gap = index === 0 ? afterHeadingGap : entryGap;

    if (highlights.length <= 3) {
      blocks.push({
        id: `${blockPrefix}:whole`,
        spaceBefore: gap,
        keepWithNext: false,
        render: () => renderHeaderAndDesc(highlights),
      });
      return;
    }

    const leadBullets = highlights.slice(0, 2);
    const tailBullets = highlights.slice(2);

    blocks.push({
      id: `${blockPrefix}:lead`,
      spaceBefore: gap,
      keepWithNext: false,
      render: () => renderHeaderAndDesc(leadBullets),
    });

    tailBullets.forEach((bullet, bIdx) => {
      blocks.push({
        id: `${blockPrefix}:b:${bIdx}`,
        spaceBefore: 4,
        keepWithNext: false,
        render: () => (
          <div
            className={isCreativeMain ? "border-l-2 pl-3.5" : undefined}
            style={isCreativeMain ? { borderColor: `${colors.primary}35` } : undefined}
          >
            <BulletLine text={bullet} tokens={tokens} accentColor={bulletColor} />
          </div>
        ),
      });
    });
  };

  switch (section.kind) {
    case "summary": {
      if (isExecutive) {
        blocks.push({
          id: "summary:exec-callout",
          spaceBefore: afterHeadingGap,
          keepWithNext: false,
          render: () => (
            <div
              className="rounded-xs border-l-[3px] px-4 py-3"
              style={{ borderColor: colors.primary, backgroundColor: colors.sidebar }}
            >
              <p className="whitespace-pre-line">{section.content}</p>
            </div>
          ),
        });
        break;
      }

      const paragraphs = section.content
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean);
      const safeParagraphs = paragraphs.length > 0 ? paragraphs : [section.content];

      safeParagraphs.forEach((paragraph, idx) => {
        blocks.push({
          id: `summary:p:${idx}`,
          spaceBefore: idx === 0 ? afterHeadingGap : 8,
          keepWithNext: false,
          render: () => <p>{paragraph}</p>,
        });
      });
      break;
    }

    case "experience": {
      section.items.forEach((exp, idx) => {
        pushEntryWithBullets(`exp:${exp.id}`, idx, exp.highlights, (inlineBullets) => (
          <div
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

            {!isClassic && !isAcademic && !isTech && !isMinimal &&
            (exp.company || exp.location || exp.employmentType) ? (
              <p
                className="mt-0.5 font-medium"
                style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}
              >
                {[exp.company, exp.employmentType, exp.location].filter(Boolean).join(" · ")}
              </p>
            ) : null}

            {(isClassic || isAcademic || isTech || isMinimal) &&
            (exp.location || exp.employmentType) ? (
              <p className="mt-0.5" style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.muted }}>
                {[exp.employmentType, exp.location].filter(Boolean).join(" · ")}
              </p>
            ) : null}

            {exp.description ? <p className="mt-1 whitespace-pre-line">{exp.description}</p> : null}

            {inlineBullets.length > 0 ? (
              <div className={isCompact ? "mt-1 space-y-0.5" : "mt-1.5 space-y-1"}>
                {inlineBullets.map((line, lineIdx) => (
                  <BulletLine
                    key={lineIdx}
                    text={line}
                    tokens={tokens}
                    accentColor={bulletColor}
                  />
                ))}
              </div>
            ) : null}
          </div>
        ));
      });
      break;
    }

    case "education": {
      section.items.forEach((edu, idx) => {
        blocks.push({
          id: `edu:${edu.id}`,
          spaceBefore: idx === 0 ? afterHeadingGap : entryGap,
          keepWithNext: false,
          render: () => (
            <div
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
          ),
        });
      });
      break;
    }

    case "skills": {
      const style = layout.skillDisplayStyle;
      if (isCompact) {
        blocks.push({
          id: "skills:compact-grid",
          spaceBefore: afterHeadingGap,
          keepWithNext: false,
          render: () => (
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {section.groups.map((group) => (
                <p key={group.id}>
                  {group.category ? (
                    <strong style={{ color: colors.heading }}>{group.category}: </strong>
                  ) : null}
                  <span>{group.items.map((item) => item.name).join(", ")}</span>
                </p>
              ))}
            </div>
          ),
        });
        break;
      }

      section.groups.forEach((group, idx) => {
        blocks.push({
          id: `skillgrp:${group.id}`,
          spaceBefore: idx === 0 ? afterHeadingGap : 8,
          keepWithNext: false,
          render: () => {
            if (isMinimal || style === "plain") {
              return (
                <p>
                  {group.category ? (
                    <strong style={{ color: colors.heading }}>{group.category}: </strong>
                  ) : null}
                  <span>{group.items.map((item) => item.name).join(isMinimal ? " · " : ", ")}</span>
                </p>
              );
            }

            if (isTech || style === "tags") {
              return (
                <div>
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
              );
            }

            if (style === "proficiency") {
              return (
                <div>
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
              );
            }

            return (
              <p>
                {group.category ? (
                  <strong style={{ color: colors.heading }}>{group.category}: </strong>
                ) : null}
                <span>{group.items.map((item) => item.name).join(", ")}</span>
              </p>
            );
          },
        });
      });
      break;
    }

    case "projects": {
      section.items.forEach((proj, idx) => {
        pushEntryWithBullets(`proj:${proj.id}`, idx, proj.highlights, (inlineBullets) => (
          <div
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

            {inlineBullets.length > 0 ? (
              <div className={isCompact ? "mt-1 space-y-0.5" : "mt-1.5 space-y-1"}>
                {inlineBullets.map((line, lineIdx) => (
                  <BulletLine
                    key={lineIdx}
                    text={line}
                    tokens={tokens}
                    accentColor={bulletColor}
                  />
                ))}
              </div>
            ) : null}
          </div>
        ));
      });
      break;
    }

    case "certifications": {
      section.items.forEach((cert, idx) => {
        blocks.push({
          id: `cert:${cert.id}`,
          spaceBefore: idx === 0 ? afterHeadingGap : isCompact ? 5 : 8,
          keepWithNext: false,
          render: () => (
            <div>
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
          ),
        });
      });
      break;
    }

    case "languages": {
      blocks.push({
        id: "languages:list",
        spaceBefore: afterHeadingGap,
        keepWithNext: false,
        render: () =>
          isSidebar ? (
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
          ),
      });
      break;
    }

    case "awards": {
      section.items.forEach((award, idx) => {
        blocks.push({
          id: `award:${award.id}`,
          spaceBefore: idx === 0 ? afterHeadingGap : isCompact ? 5 : 8,
          keepWithNext: false,
          render: () => (
            <div>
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
          ),
        });
      });
      break;
    }

    case "publications": {
      section.items.forEach((pub, idx) => {
        blocks.push({
          id: `pub:${pub.id}`,
          spaceBefore: idx === 0 ? afterHeadingGap : 10,
          keepWithNext: false,
          render: () =>
            isAcademic ? (
              <div className="pl-6 -indent-6">
                <p>
                  {pub.authors ? <span>{pub.authors}. </span> : null}
                  {pub.dateLabel ? <span>({pub.dateLabel}). </span> : null}
                  <strong style={{ color: colors.heading }}>&ldquo;{pub.title}.&rdquo; </strong>
                  {pub.publisher ? <em>{pub.publisher}. </em> : null}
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
            ) : (
              <div>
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
            ),
        });
      });
      break;
    }

    case "activity": {
      section.items.forEach((act, idx) => {
        pushEntryWithBullets(`act:${section.key}:${act.id}`, idx, act.highlights, (inlineBullets) => (
          <div>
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
            {inlineBullets.length > 0 ? (
              <div className="mt-1.5 space-y-1">
                {inlineBullets.map((line, lineIdx) => (
                  <BulletLine
                    key={lineIdx}
                    text={line}
                    tokens={tokens}
                    accentColor={bulletColor}
                  />
                ))}
              </div>
            ) : null}
          </div>
        ));
      });
      break;
    }

    case "interests": {
      blocks.push({
        id: "interests:list",
        spaceBefore: afterHeadingGap,
        keepWithNext: false,
        render: () =>
          isSidebar ? (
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
          ),
      });
      break;
    }

    case "references": {
      blocks.push({
        id: "references:grid",
        spaceBefore: afterHeadingGap,
        keepWithNext: false,
        render: () => (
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
        ),
      });
      break;
    }

    case "custom": {
      section.items.forEach((item, idx) => {
        pushEntryWithBullets(`custom:${section.key}:${item.id}`, idx, item.highlights, (inlineBullets) => (
          <div>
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
            {inlineBullets.length > 0 ? (
              <div className="mt-1.5 space-y-1">
                {inlineBullets.map((line, lineIdx) => (
                  <BulletLine
                    key={lineIdx}
                    text={line}
                    tokens={tokens}
                    accentColor={bulletColor}
                  />
                ))}
              </div>
            ) : null}
          </div>
        ));
      });
      break;
    }
  }

  return blocks;
}

/**
 * Builds the complete atomic block list for all 10 templates (single-column and two-column).
 */
export function buildDocumentBlockPlan(viewModel: NormalizedCVViewModel): DocumentBlockPlan {
  const tokens = resolveHtmlTokens(viewModel.customization);
  const { personalInfo, sections, customization } = viewModel;
  const { colors, layout } = customization;

  if (viewModel.templateId === "creative") {
    const sidebarBlocks: DocumentBlock[] = [];
    const mainBlocks: DocumentBlock[] = [];

    sidebarBlocks.push({
      id: "creative:identity",
      spaceBefore: 0,
      keepWithNext: false,
      render: () => (
        <div className="space-y-3">
          {personalInfo.photo ? (
            <Image
              src={personalInfo.photo.dataUrl}
              alt={personalInfo.photo.alt}
              width={86}
              height={86}
              unoptimized
              className={
                personalInfo.photo.shape === "circle"
                  ? "h-21 w-21 rounded-full border-2 border-white object-cover shadow-xs"
                  : personalInfo.photo.shape === "rounded"
                    ? "h-21 w-21 rounded-xl border-2 border-white object-cover shadow-xs"
                    : "h-21 w-21 rounded-none border-2 border-white object-cover shadow-xs"
              }
            />
          ) : (
            <div
              className="flex h-14 w-14 items-center justify-center rounded-xl font-bold text-white shadow-xs"
              style={{
                backgroundColor: colors.primary,
                fontFamily: tokens.headingFont,
                fontSize: "18px",
              }}
              aria-hidden="true"
            >
              {getInitials(personalInfo.fullName)}
            </div>
          )}

          <div>
            {personalInfo.fullName ? (
              <h1
                style={{
                  fontFamily: tokens.headingFont,
                  fontSize: `${tokens.nameSizePx - 2}px`,
                  fontWeight: tokens.headingWeight,
                  color: colors.heading,
                  lineHeight: 1.15,
                  letterSpacing: "-0.02em",
                }}
              >
                {personalInfo.fullName}
              </h1>
            ) : null}

            {personalInfo.headline ? (
              <p
                className="mt-1 font-semibold"
                style={{ fontSize: `${tokens.headlineSizePx - 1}px`, color: colors.primary }}
              >
                {personalInfo.headline}
              </p>
            ) : null}
          </div>
        </div>
      ),
    });

    if (
      personalInfo.email ||
      personalInfo.phone ||
      personalInfo.locationLine ||
      personalInfo.addressLine ||
      personalInfo.links.length > 0
    ) {
      sidebarBlocks.push({
        id: "creative:contact",
        spaceBefore: Math.max(14, tokens.sectionGapPx - 4),
        keepWithNext: false,
        render: () => (
          <div className="space-y-1.5 border-t border-black/10 pt-3.5">
            <h2
              className="mb-2 uppercase tracking-[0.12em]"
              style={{
                fontFamily: tokens.headingFont,
                fontSize: `${tokens.sectionTitleSizePx - 1}px`,
                fontWeight: tokens.headingWeight,
                color: colors.primary,
              }}
            >
              Contact
            </h2>
            <div className="space-y-1.5" style={{ fontSize: `${tokens.metaSizePx}px`, color: colors.body }}>
              {personalInfo.email ? (
                <p className="flex items-start gap-2 break-all">
                  {layout.showIcons ? (
                    <Mail
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: colors.primary }}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{personalInfo.email}</span>
                </p>
              ) : null}
              {personalInfo.phone ? (
                <p className="flex items-start gap-2">
                  {layout.showIcons ? (
                    <Phone
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: colors.primary }}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{personalInfo.phone}</span>
                </p>
              ) : null}
              {personalInfo.addressLine || personalInfo.locationLine ? (
                <p className="flex items-start gap-2">
                  {layout.showIcons ? (
                    <MapPin
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: colors.primary }}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{personalInfo.addressLine || personalInfo.locationLine}</span>
                </p>
              ) : null}
              {personalInfo.links.map((link) => (
                <p key={link.id} className="flex items-start gap-2 break-all">
                  {layout.showIcons ? (
                    <Globe
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: colors.primary }}
                      aria-hidden="true"
                    />
                  ) : null}
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-black/20 underline-offset-2"
                    style={{ color: colors.primary }}
                  >
                    {link.displayText}
                  </a>
                </p>
              ))}
              {personalInfo.optionalDetails.map((detail) => (
                <p
                  key={detail.label}
                  style={{ fontSize: `${tokens.metaSizePx - 0.5}px`, color: colors.muted }}
                >
                  <strong>{detail.label}:</strong> {detail.value}
                </p>
              ))}
            </div>
          </div>
        ),
      });
    }

    for (const section of sections) {
      if (SIDEBAR_SECTION_SET.has(section.key)) {
        sidebarBlocks.push(
          ...buildBlocksForSection(
            section,
            customization,
            tokens,
            "creative-sidebar",
            Math.max(14, tokens.sectionGapPx - 4)
          )
        );
      } else {
        mainBlocks.push(
          ...buildBlocksForSection(
            section,
            customization,
            tokens,
            "creative-main",
            mainBlocks.length === 0 ? 0 : tokens.sectionGapPx
          )
        );
      }
    }

    return {
      layout: "two-column",
      singleBlocks: [],
      sidebarBlocks,
      mainBlocks,
    };
  }

  const singleVariant: Exclude<TemplateId, "creative"> = viewModel.templateId;
  const sectionGap =
    singleVariant === "compact" ? Math.max(12, tokens.sectionGapPx - 4) : tokens.sectionGapPx;

  const singleBlocks: DocumentBlock[] = [
    {
      id: `single:header:${singleVariant}`,
      spaceBefore: 0,
      keepWithNext: false,
      render: () => renderSingleHeader(viewModel, tokens, singleVariant),
    },
  ];

  for (const section of sections) {
    singleBlocks.push(
      ...buildBlocksForSection(section, customization, tokens, singleVariant, sectionGap)
    );
  }

  return {
    layout: "single-column",
    singleBlocks,
    sidebarBlocks: [],
    mainBlocks: [],
  };
}