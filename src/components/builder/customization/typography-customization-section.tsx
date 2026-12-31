"use client";

import { FONT_CATALOG } from "@/config/palettes";
import { useCVStore } from "@/features/cv/state/cv-store";
import type {
  FontFamilyId,
  FontSizeScale,
  HeadingWeight,
  LetterSpacingPreset,
  LineHeightPreset,
} from "@/features/cv/types/cv";
import { cn } from "@/lib/utils";

const FONT_SIZE_OPTIONS: readonly { id: FontSizeScale; label: string; hint: string }[] = [
  { id: "sm", label: "Compact", hint: "9.5pt floor" },
  { id: "md", label: "Standard", hint: "10pt balanced" },
  { id: "lg", label: "Comfortable", hint: "10.5pt airy" },
] as const;

const HEADING_WEIGHT_OPTIONS: readonly { id: HeadingWeight; label: string }[] = [
  { id: "semibold", label: "Semibold (600)" },
  { id: "bold", label: "Bold (700)" },
] as const;

const LINE_HEIGHT_OPTIONS: readonly { id: LineHeightPreset; label: string }[] = [
  { id: "tight", label: "Tight (1.38)" },
  { id: "normal", label: "Normal (1.50)" },
  { id: "relaxed", label: "Relaxed (1.64)" },
] as const;

const LETTER_SPACING_OPTIONS: readonly { id: LetterSpacingPreset; label: string }[] = [
  { id: "tight", label: "Tight" },
  { id: "normal", label: "Normal" },
  { id: "wide", label: "Wide" },
] as const;

export function TypographyCustomizationSection() {
  const typography = useCVStore((state) => state.document.customization.typography);
  const updateTypography = useCVStore((state) => state.updateTypography);

  const selectClass =
    "h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground shadow-2xs transition-colors focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30";

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-foreground">Curated Typography</h3>
        <p className="mt-1 text-xs leading-relaxed text-text-secondary">
          All typefaces are self-hosted locally for crisp rendering and zero external font requests.
        </p>
      </div>

      {/* Heading & Body Font Selectors */}
      <div className="grid grid-cols-1 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="custom-heading-font" className="text-xs font-medium text-foreground">
            Heading font
          </label>
          <select
            id="custom-heading-font"
            value={typography.headingFont}
            onChange={(event) =>
              updateTypography({ headingFont: event.target.value as FontFamilyId })
            }
            className={selectClass}
          >
            {FONT_CATALOG.map((font) => (
              <option key={font.id} value={font.id}>
                {font.label} ({font.category})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="custom-body-font" className="text-xs font-medium text-foreground">
            Body font
          </label>
          <select
            id="custom-body-font"
            value={typography.bodyFont}
            onChange={(event) =>
              updateTypography({ bodyFont: event.target.value as FontFamilyId })
            }
            className={selectClass}
          >
            {FONT_CATALOG.map((font) => (
              <option key={font.id} value={font.id}>
                {font.label} ({font.category})
              </option>
            ))}
          </select>
        </div>

        {/* Live Type Specimen */}
        <div className="rounded-lg border border-border bg-white p-3.5 text-[#171A23]">
          <p
            className="text-base"
            style={{
              fontFamily:
                FONT_CATALOG.find((f) => f.id === typography.headingFont)?.cssVariable ??
                "var(--font-doc-inter)",
              fontWeight: typography.headingWeight === "semibold" ? 600 : 700,
            }}
          >
            Heading Specimen — Work Experience
          </p>
          <p
            className="mt-1 text-xs text-[#374151]"
            style={{
              fontFamily:
                FONT_CATALOG.find((f) => f.id === typography.bodyFont)?.cssVariable ??
                "var(--font-doc-inter)",
              lineHeight:
                typography.lineHeight === "tight"
                  ? 1.38
                  : typography.lineHeight === "relaxed"
                    ? 1.64
                    : 1.5,
              letterSpacing:
                typography.letterSpacing === "tight"
                  ? "-0.015em"
                  : typography.letterSpacing === "wide"
                    ? "0.025em"
                    : "0em",
            }}
          >
            Engineered deterministic client-side PDF and editable Word document pipelines with
            accessible typographic hierarchy.
          </p>
        </div>
      </div>

      {/* Font Size Scale */}
      <div className="space-y-2 border-t border-border pt-5">
        <span className="text-xs font-medium text-foreground">Font size scale</span>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Font size scale">
          {FONT_SIZE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={typography.fontSizeScale === opt.id}
              onClick={() => updateTypography({ fontSizeScale: opt.id })}
              className={cn(
                "rounded-lg border px-2.5 py-2 text-center transition-colors",
                typography.fontSizeScale === opt.id
                  ? "border-primary bg-accent-soft text-accent-soft-foreground"
                  : "border-border bg-surface text-text-secondary hover:bg-surface-muted hover:text-foreground"
              )}
            >
              <span className="block text-xs font-semibold">{opt.label}</span>
              <span className="mt-0.5 block text-[10px] opacity-80">{opt.hint}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Heading Weight */}
      <div className="space-y-2">
        <span className="text-xs font-medium text-foreground">Heading weight</span>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Heading weight">
          {HEADING_WEIGHT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={typography.headingWeight === opt.id}
              onClick={() => updateTypography({ headingWeight: opt.id })}
              className={cn(
                "rounded-md border px-3 py-2 text-xs font-medium transition-colors",
                typography.headingWeight === opt.id
                  ? "border-primary bg-accent-soft text-accent-soft-foreground"
                  : "border-border bg-surface text-text-secondary hover:bg-surface-muted hover:text-foreground"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Line Height */}
      <div className="space-y-2">
        <span className="text-xs font-medium text-foreground">Line height</span>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Line height">
          {LINE_HEIGHT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={typography.lineHeight === opt.id}
              onClick={() => updateTypography({ lineHeight: opt.id })}
              className={cn(
                "rounded-md border px-2 py-2 text-xs font-medium transition-colors",
                typography.lineHeight === opt.id
                  ? "border-primary bg-accent-soft text-accent-soft-foreground"
                  : "border-border bg-surface text-text-secondary hover:bg-surface-muted hover:text-foreground"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Letter Spacing */}
      <div className="space-y-2">
        <span className="text-xs font-medium text-foreground">Letter spacing</span>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Letter spacing">
          {LETTER_SPACING_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={typography.letterSpacing === opt.id}
              onClick={() => updateTypography({ letterSpacing: opt.id })}
              className={cn(
                "rounded-md border px-2 py-2 text-xs font-medium transition-colors",
                typography.letterSpacing === opt.id
                  ? "border-primary bg-accent-soft text-accent-soft-foreground"
                  : "border-border bg-surface text-text-secondary hover:bg-surface-muted hover:text-foreground"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}