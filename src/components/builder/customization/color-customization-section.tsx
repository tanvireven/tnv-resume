"use client";

import { AlertTriangle, Check, CheckCircle2, RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { COLOR_PALETTE_PRESETS, DOCUMENT_THEME_PRESETS } from "@/config/palettes";
import { getTemplateDefaultCustomization } from "@/features/cv/defaults/customization";
import { useCVStore } from "@/features/cv/state/cv-store";
import type { CVColors } from "@/features/cv/types/cv";
import { getContrastRatio, meetsWCAGAA } from "@/features/cv/utils/contrast";
import { cn } from "@/lib/utils";
import { getTemplateDefinition } from "@/templates/registry";

const HEX_PATTERN = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

const PAPER_SWATCHES = [
  { label: "Pure White", hex: "#FFFFFF" },
  { label: "Soft Paper", hex: "#FCFCFA" },
  { label: "Warm Ivory", hex: "#FAF8F5" },
  { label: "Cool Tint", hex: "#F8FAFC" },
] as const;

interface HexColorFieldProps {
  id: string;
  label: string;
  description?: string;
  value: string;
  onChange: (hex: string) => void;
}

function normalizeSixDigitHex(hex: string): string {
  const clean = hex.trim().replace(/^#/, "");
  if (clean.length === 3) {
    return `#${clean.charAt(0).repeat(2)}${clean.charAt(1).repeat(2)}${clean.charAt(2).repeat(2)}`.toUpperCase();
  }
  return `#${clean}`.toUpperCase();
}

function HexColorField({ id, label, description, value, onChange }: HexColorFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const displayValue = draft ?? value;
  const normalizedDraft = displayValue.startsWith("#") ? displayValue : `#${displayValue}`;
  const isInvalid = draft !== null && !HEX_PATTERN.test(normalizedDraft);

  function handleTextChange(raw: string) {
    setDraft(raw);
    const candidate = raw.trim().startsWith("#") ? raw.trim() : `#${raw.trim()}`;
    if (HEX_PATTERN.test(candidate)) {
      onChange(normalizeSixDigitHex(candidate));
    }
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={`${id}-hex`}>{label}</Label>
        {description ? <span className="text-[11px] text-text-secondary">{description}</span> : null}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={`${label} color picker`}
          value={HEX_PATTERN.test(value) ? normalizeSixDigitHex(value) : "#111827"}
          onChange={(event) => {
            setDraft(null);
            onChange(event.target.value.toUpperCase());
          }}
          className="h-9 w-10 shrink-0 cursor-pointer rounded-md border border-border bg-surface p-0.5"
        />
        <Input
          id={`${id}-hex`}
          value={displayValue}
          maxLength={7}
          spellCheck={false}
          aria-invalid={isInvalid}
          placeholder="#4F46E5"
          onChange={(event) => handleTextChange(event.target.value)}
          onBlur={() => setDraft(null)}
          className="font-mono text-xs uppercase"
        />
      </div>

      {isInvalid ? (
        <p role="alert" className="text-[11px] font-medium text-error">
          Enter a valid 3- or 6-digit HEX color (e.g., #4F46E5).
        </p>
      ) : null}
    </div>
  );
}

export function ColorCustomizationSection() {
  const templateId = useCVStore((state) => state.document.templateId);
  const customization = useCVStore((state) => state.document.customization);
  const updateColors = useCVStore((state) => state.updateColors);
  const applyDocumentTheme = useCVStore((state) => state.applyDocumentTheme);

  const templateDef = getTemplateDefinition(templateId);
  const { colors, documentTheme } = customization;

  const bodyRatio = getContrastRatio(colors.body, colors.background);
  const headingRatio = getContrastRatio(colors.heading, colors.background);
  const primaryRatio = getContrastRatio(colors.primary, colors.background);
  const sidebarRatio = templateDef.supportedFeatures.supportsSidebarColor
    ? getContrastRatio(colors.body, colors.sidebar)
    : null;

  const contrastIssues: string[] = [];
  if (!meetsWCAGAA(colors.body, colors.background)) {
    contrastIssues.push(`Body text vs paper (${bodyRatio ?? 0}:1 — aim for 4.5:1+)`);
  }
  if (!meetsWCAGAA(colors.heading, colors.background)) {
    contrastIssues.push(`Headings vs paper (${headingRatio ?? 0}:1 — aim for 4.5:1+)`);
  }
  if (!meetsWCAGAA(colors.primary, colors.background, true)) {
    contrastIssues.push(`Accent color vs paper (${primaryRatio ?? 0}:1 — aim for 3.0:1+)`);
  }
  if (
    templateDef.supportedFeatures.supportsSidebarColor &&
    !meetsWCAGAA(colors.body, colors.sidebar)
  ) {
    contrastIssues.push(`Sidebar text vs sidebar tint (${sidebarRatio ?? 0}:1 — aim for 4.5:1+)`);
  }

  function handleResetColorsToTemplate() {
    const defaults = getTemplateDefaultCustomization(templateId);
    updateColors(defaults.colors);
    toast.success(`Colors reset to ${templateDef.name} defaults.`);
  }

  function handleColorPatch(patch: Partial<CVColors>) {
    updateColors(patch);
  }

  return (
    <div className="space-y-6">
      {/* Document Themes */}
      <div className="space-y-2.5">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Document Theme</h3>
          <p className="mt-0.5 text-xs text-text-secondary">
            Independent of application Dark Mode so exported resumes remain print-ready.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {DOCUMENT_THEME_PRESETS.map((theme) => {
            const active = documentTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                aria-pressed={active}
                onClick={() => applyDocumentTheme(theme.id)}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors",
                  active
                    ? "border-primary bg-accent-soft/60 text-foreground"
                    : "border-border bg-surface text-foreground hover:bg-surface-muted/60"
                )}
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold">{theme.label}</p>
                  <p className="mt-0.5 text-[11px] text-text-secondary">{theme.description}</p>
                </div>

                {theme.colors ? (
                  <div className="flex shrink-0 items-center gap-1" aria-hidden="true">
                    <span
                      className="h-4 w-4 rounded-full border border-black/15"
                      style={{ backgroundColor: theme.colors.primary }}
                    />
                    <span
                      className="h-4 w-4 rounded-full border border-black/15"
                      style={{ backgroundColor: theme.colors.heading }}
                    />
                  </div>
                ) : (
                  <span className="shrink-0 text-[11px] font-medium text-primary">Auto</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 10 WCAG-Verified Preset Palettes */}
      <div className="space-y-2.5 border-t border-border pt-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-foreground">Preset Palettes</h3>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleResetColorsToTemplate}
            className="h-7 px-2 text-xs"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset colors</span>
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {COLOR_PALETTE_PRESETS.map((palette) => {
            const active =
              colors.primary.toLowerCase() === palette.colors.primary.toLowerCase() &&
              colors.heading.toLowerCase() === palette.colors.heading.toLowerCase();
            return (
              <button
                key={palette.id}
                type="button"
                aria-pressed={active}
                onClick={() => updateColors(palette.colors)}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors",
                  active
                    ? "border-primary bg-accent-soft/60 text-foreground"
                    : "border-border bg-surface text-text-secondary hover:bg-surface-muted hover:text-foreground"
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-4 w-4 shrink-0 rounded-full border border-black/15"
                    style={{ backgroundColor: palette.colors.primary }}
                    aria-hidden="true"
                  />
                  <span className="truncate text-xs font-medium text-foreground">
                    {palette.name}
                  </span>
                </span>
                {active ? <Check className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live WCAG Contrast Status */}
      {contrastIssues.length > 0 ? (
        <div
          role="alert"
          className="space-y-2 rounded-lg border border-warning/40 bg-warning/10 p-3.5 text-xs text-foreground"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-semibold">Low readability contrast detected</p>
              <ul className="list-disc space-y-0.5 pl-4 text-[11px] text-text-secondary">
                {contrastIssues.map((issue) => (
                  <li key={issue}>{issue}</li>
                ))}
              </ul>
            </div>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleResetColorsToTemplate}
            className="w-full"
          >
            Restore readable colors
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-xs text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            WCAG AA contrast verified (Body {bodyRatio}:1 · Headings {headingRatio}:1)
          </span>
        </div>
      )}

      {/* Granular Custom Color Pickers + HEX Inputs */}
      <div className="space-y-4 border-t border-border pt-5">
        <h3 className="text-sm font-semibold text-foreground">Custom Colors</h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <HexColorField
            id="color-primary"
            label="Primary / Accent"
            value={colors.primary}
            onChange={(primary) => handleColorPatch({ primary })}
          />

          <HexColorField
            id="color-heading"
            label="Heading text"
            value={colors.heading}
            onChange={(heading) => handleColorPatch({ heading })}
          />

          <HexColorField
            id="color-body"
            label="Body text"
            value={colors.body}
            onChange={(body) => handleColorPatch({ body })}
          />

          <HexColorField
            id="color-muted"
            label="Secondary / Meta text"
            value={colors.muted}
            onChange={(muted) => handleColorPatch({ muted })}
          />
        </div>

        {/* Paper Background */}
        <div className="space-y-2.5 pt-1">
          <HexColorField
            id="color-background"
            label="Paper background"
            description="Keep light for print legibility"
            value={colors.background}
            onChange={(background) => handleColorPatch({ background })}
          />
          <div className="flex flex-wrap gap-1.5">
            {PAPER_SWATCHES.map((swatch) => (
              <button
                key={swatch.hex}
                type="button"
                onClick={() => handleColorPatch({ background: swatch.hex })}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors",
                  colors.background.toUpperCase() === swatch.hex
                    ? "border-primary bg-accent-soft/60 text-foreground"
                    : "border-border bg-surface text-text-secondary hover:text-foreground"
                )}
              >
                <span
                  className="h-3 w-3 rounded-full border border-black/15"
                  style={{ backgroundColor: swatch.hex }}
                  aria-hidden="true"
                />
                <span>{swatch.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Sidebar Color (Conditional on Template Support) */}
        {templateDef.supportedFeatures.supportsSidebarColor ? (
          <div className="border-t border-border pt-4">
            <HexColorField
              id="color-sidebar"
              label="Sidebar tint"
              description={`Supported by ${templateDef.name}`}
              value={colors.sidebar}
              onChange={(sidebar) => handleColorPatch({ sidebar })}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}