"use client";

import { useCVStore } from "@/features/cv/state/cv-store";
import type {
  BulletStyle,
  DensityScale,
  HeaderAlignment,
  PageSize,
  SidebarRatio,
  SkillDisplayStyle,
} from "@/features/cv/types/cv";
import { cn } from "@/lib/utils";
import { getTemplateDefinition } from "@/templates/registry";

const DENSITY_OPTIONS: readonly { id: DensityScale; label: string }[] = [
  { id: "compact", label: "Compact" },
  { id: "normal", label: "Normal" },
  { id: "spacious", label: "Spacious" },
] as const;

const SIDEBAR_RATIOS: readonly { value: SidebarRatio; label: string }[] = [
  { value: 28, label: "28% / 72%" },
  { value: 32, label: "32% / 68%" },
  { value: 36, label: "36% / 64%" },
] as const;

const BULLET_STYLES: readonly { id: BulletStyle; label: string }[] = [
  { id: "disc", label: "Disc (•)" },
  { id: "dash", label: "Dash (–)" },
  { id: "square", label: "Square (▪)" },
] as const;

const SKILL_STYLES: readonly { id: SkillDisplayStyle; label: string }[] = [
  { id: "categorized", label: "Categorized" },
  { id: "tags", label: "Tags / Pills" },
  { id: "plain", label: "Plain Text" },
  { id: "proficiency", label: "With Level" },
] as const;

export function LayoutCustomizationSection() {
  const templateId = useCVStore((state) => state.document.templateId);
  const layout = useCVStore((state) => state.document.customization.layout);
  const hasPhoto = useCVStore((state) => state.document.personalInfo.photo !== null);
  const updateLayout = useCVStore((state) => state.updateLayout);
  const setActiveSection = useCVStore((state) => state.setActiveSection);
  const setCustomizeOpen = useCVStore((state) => state.setCustomizeOpen);

  const templateDef = getTemplateDefinition(templateId);
  const features = templateDef.supportedFeatures;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-foreground">Page &amp; Spacing Layout</h3>
        <p className="mt-1 text-xs leading-relaxed text-text-secondary">
          Configure paper dimensions, margins, vertical rhythm, and visual elements supported by{" "}
          <strong className="text-foreground">{templateDef.name}</strong>.
        </p>
      </div>

      {/* Page Size */}
      <div className="space-y-2">
        <span className="text-xs font-medium text-foreground">Page size</span>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Page size">
          {(
            [
              { id: "a4", label: "A4 (210 × 297 mm)", note: "International" },
              { id: "letter", label: "US Letter (8.5 × 11 in)", note: "North America" },
            ] satisfies Array<{ id: PageSize; label: string; note: string }>
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={layout.pageSize === opt.id}
              onClick={() => updateLayout({ pageSize: opt.id })}
              className={cn(
                "rounded-lg border px-3 py-2 text-left transition-colors",
                layout.pageSize === opt.id
                  ? "border-primary bg-accent-soft text-accent-soft-foreground"
                  : "border-border bg-surface text-text-secondary hover:bg-surface-muted hover:text-foreground"
              )}
            >
              <span className="block text-xs font-semibold">{opt.label}</span>
              <span className="mt-0.5 block text-[10px] opacity-80">{opt.note}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Page Margins */}
      <div className="space-y-2">
        <span className="text-xs font-medium text-foreground">Page margins</span>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Page margins">
          {DENSITY_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={layout.marginPreset === opt.id}
              onClick={() => updateLayout({ marginPreset: opt.id })}
              className={cn(
                "rounded-md border px-2.5 py-2 text-xs font-medium transition-colors",
                layout.marginPreset === opt.id
                  ? "border-primary bg-accent-soft text-accent-soft-foreground"
                  : "border-border bg-surface text-text-secondary hover:bg-surface-muted hover:text-foreground"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Section Spacing */}
      <div className="space-y-2">
        <span className="text-xs font-medium text-foreground">Section spacing</span>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Section spacing">
          {DENSITY_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={layout.sectionSpacing === opt.id}
              onClick={() => updateLayout({ sectionSpacing: opt.id })}
              className={cn(
                "rounded-md border px-2.5 py-2 text-xs font-medium transition-colors",
                layout.sectionSpacing === opt.id
                  ? "border-primary bg-accent-soft text-accent-soft-foreground"
                  : "border-border bg-surface text-text-secondary hover:bg-surface-muted hover:text-foreground"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Conditional Column Proportions (Two-Column Templates) */}
      {features.supportsColumnRatio ? (
        <div className="space-y-2 border-t border-border pt-5">
          <span className="text-xs font-medium text-foreground">
            Column proportions (Sidebar / Main)
          </span>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Column proportions">
            {SIDEBAR_RATIOS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={layout.sidebarRatio === opt.value}
                onClick={() => updateLayout({ sidebarRatio: opt.value })}
                className={cn(
                  "rounded-md border px-2 py-2 font-mono text-xs font-medium transition-colors",
                  layout.sidebarRatio === opt.value
                    ? "border-primary bg-accent-soft text-accent-soft-foreground"
                    : "border-border bg-surface text-text-secondary hover:bg-surface-muted hover:text-foreground"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Conditional Header Alignment */}
      {features.supportsHeaderAlignment ? (
        <div className="space-y-2 border-t border-border pt-5">
          <span className="text-xs font-medium text-foreground">Header alignment</span>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Header alignment">
            {(
              [
                { id: "left", label: "Left-aligned" },
                { id: "center", label: "Centered" },
              ] satisfies Array<{ id: HeaderAlignment; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={layout.headerAlignment === opt.id}
                onClick={() => updateLayout({ headerAlignment: opt.id })}
                className={cn(
                  "rounded-md border px-3 py-2 text-xs font-medium transition-colors",
                  layout.headerAlignment === opt.id
                    ? "border-primary bg-accent-soft text-accent-soft-foreground"
                    : "border-border bg-surface text-text-secondary hover:bg-surface-muted hover:text-foreground"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Bullet Style & Skill Style */}
      <div className="space-y-4 border-t border-border pt-5">
        <div className="space-y-2">
          <span className="text-xs font-medium text-foreground">Bullet style</span>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Bullet style">
            {BULLET_STYLES.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={layout.bulletStyle === opt.id}
                onClick={() => updateLayout({ bulletStyle: opt.id })}
                className={cn(
                  "rounded-md border px-2 py-2 text-xs font-medium transition-colors",
                  layout.bulletStyle === opt.id
                    ? "border-primary bg-accent-soft text-accent-soft-foreground"
                    : "border-border bg-surface text-text-secondary hover:bg-surface-muted hover:text-foreground"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-medium text-foreground">Skills display format</span>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Skills display format">
            {SKILL_STYLES.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={layout.skillDisplayStyle === opt.id}
                onClick={() => updateLayout({ skillDisplayStyle: opt.id })}
                className={cn(
                  "rounded-md border px-2.5 py-2 text-xs font-medium transition-colors",
                  layout.skillDisplayStyle === opt.id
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

      {/* Visibility Switches */}
      <div className="space-y-3 border-t border-border pt-5">
        <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
          Element Visibility
        </span>

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3.5 py-2.5">
          <div>
            <span className="text-xs font-medium text-foreground">Section dividers</span>
            <p className="text-[11px] text-text-secondary">
              Horizontal rules separating header and section titles.
            </p>
          </div>
          <input
            type="checkbox"
            checked={layout.showDividers}
            onChange={(event) => updateLayout({ showDividers: event.target.checked })}
            className="h-4 w-4 rounded border-border accent-primary"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3.5 py-2.5">
          <div>
            <span className="text-xs font-medium text-foreground">Contact icons</span>
            <p className="text-[11px] text-text-secondary">
              Minimal line icons beside email, phone, location, and links.
            </p>
          </div>
          <input
            type="checkbox"
            checked={layout.showIcons}
            onChange={(event) => updateLayout({ showIcons: event.target.checked })}
            className="h-4 w-4 rounded border-border accent-primary"
          />
        </label>

        {features.supportsPhoto ? (
          <div className="rounded-lg border border-border bg-surface px-3.5 py-2.5">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <div>
                <span className="text-xs font-medium text-foreground">Show profile photo</span>
                <p className="text-[11px] text-text-secondary">
                  {hasPhoto
                    ? "Toggle your uploaded portrait on or off."
                    : "Upload an optional portrait in Personal Info first."}
                </p>
              </div>
              <input
                type="checkbox"
                checked={layout.showPhoto}
                onChange={(event) => updateLayout({ showPhoto: event.target.checked })}
                className="h-4 w-4 rounded border-border accent-primary"
              />
            </label>
            {!hasPhoto ? (
              <button
                type="button"
                onClick={() => {
                  setActiveSection("personal");
                  setCustomizeOpen(false);
                }}
                className="mt-2 text-[11px] font-medium text-primary hover:underline"
              >
                Go to Personal Info to add a photo
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}