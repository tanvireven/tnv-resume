"use client";

import { Check, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { useCVStore } from "@/features/cv/state/cv-store";
import type { CVTemplateDefinition } from "@/features/cv/types/cv";
import { cn } from "@/lib/utils";
import { TEMPLATE_CATEGORY_LABELS, TEMPLATE_LIST } from "@/templates/registry";

function TemplateSchematicThumbnail({ template }: { template: CVTemplateDefinition }) {
  const accent = template.defaultCustomization.colors.primary;
  const sidebar = template.defaultCustomization.colors.sidebar;
  const isTwoColumn = template.layout === "two-column";
  const isCentered = template.defaultCustomization.layout.headerAlignment === "center";

  if (isTwoColumn) {
    return (
      <div
        aria-hidden="true"
        className="grid aspect-[210/270] w-full grid-cols-12 overflow-hidden rounded-xs border border-[#D1D5DB] bg-white"
      >
        <div className="col-span-4 space-y-1.5 p-2" style={{ backgroundColor: sidebar }}>
          <div className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: accent }} />
          <div className="h-1.5 w-4/5 rounded-full bg-[#1F2937]/75" />
          <div className="h-1 w-3/5 rounded-full" style={{ backgroundColor: accent }} />
          <div className="pt-1 space-y-1">
            <div className="h-1 w-full rounded-full bg-[#9CA3AF]/60" />
            <div className="h-1 w-4/5 rounded-full bg-[#9CA3AF]/60" />
          </div>
          <div className="flex flex-wrap gap-0.5 pt-1">
            <span className="h-1.5 w-4 rounded-xs bg-white border border-black/10" />
            <span className="h-1.5 w-5 rounded-xs bg-white border border-black/10" />
            <span className="h-1.5 w-3.5 rounded-xs bg-white border border-black/10" />
          </div>
        </div>
        <div className="col-span-8 space-y-2 p-2">
          <div className="space-y-1">
            <div className="h-1.5 w-1/3 rounded-full" style={{ backgroundColor: accent }} />
            <div className="h-1 w-full rounded-full bg-[#D1D5DB]" />
            <div className="h-1 w-5/6 rounded-full bg-[#D1D5DB]" />
          </div>
          <div className="space-y-1 border-l-2 pl-1.5" style={{ borderColor: `${accent}55` }}>
            <div className="h-1.5 w-2/3 rounded-full bg-[#374151]/80" />
            <div className="h-1 w-full rounded-full bg-[#D1D5DB]" />
            <div className="h-1 w-4/5 rounded-full bg-[#D1D5DB]" />
          </div>
          <div className="space-y-1 border-l-2 pl-1.5" style={{ borderColor: `${accent}55` }}>
            <div className="h-1.5 w-1/2 rounded-full bg-[#374151]/80" />
            <div className="h-1 w-11/12 rounded-full bg-[#D1D5DB]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex aspect-[210/270] w-full flex-col overflow-hidden rounded-xs border border-[#D1D5DB] bg-white p-2.5"
    >
      {/* Header schematic */}
      <div
        className={cn(
          "pb-1.5 border-b",
          isCentered ? "flex flex-col items-center" : "flex flex-col items-start"
        )}
        style={{ borderColor: isCentered ? accent : "#E5E7EB" }}
      >
        <div className="h-2 w-2/3 rounded-full bg-[#111827]/85" />
        <div className="mt-1 h-1.5 w-2/5 rounded-full" style={{ backgroundColor: accent }} />
        <div className="mt-1 h-1 w-4/5 rounded-full bg-[#9CA3AF]/60" />
      </div>

      {/* Body schematic */}
      <div className="mt-2 space-y-2">
        <div className="space-y-1">
          <div className="flex items-center gap-1">
            {!isCentered ? (
              <span className="h-2 w-0.5 rounded-full" style={{ backgroundColor: accent }} />
            ) : null}
            <div className="h-1.5 w-1/3 rounded-full" style={{ backgroundColor: accent }} />
          </div>
          <div className="h-1 w-full rounded-full bg-[#D1D5DB]" />
          <div className="h-1 w-11/12 rounded-full bg-[#D1D5DB]" />
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1">
            {!isCentered ? (
              <span className="h-2 w-0.5 rounded-full" style={{ backgroundColor: accent }} />
            ) : null}
            <div className="h-1.5 w-2/5 rounded-full" style={{ backgroundColor: accent }} />
          </div>
          <div className="h-1 w-3/4 rounded-full bg-[#374151]/70" />
          <div className="h-1 w-full rounded-full bg-[#D1D5DB]" />
          <div className="h-1 w-5/6 rounded-full bg-[#D1D5DB]" />
        </div>

        <div className="space-y-1">
          <div className="h-1.5 w-1/4 rounded-full" style={{ backgroundColor: accent }} />
          <div className="flex flex-wrap gap-1">
            <span className="h-1.5 w-6 rounded-full" style={{ backgroundColor: `${accent}30` }} />
            <span className="h-1.5 w-7 rounded-full" style={{ backgroundColor: `${accent}30` }} />
            <span className="h-1.5 w-5 rounded-full" style={{ backgroundColor: `${accent}30` }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function TemplateSelectorSection() {
  const activeTemplateId = useCVStore((state) => state.document.templateId);
  const setTemplate = useCVStore((state) => state.setTemplate);
  const [preserveCustomStyle, setPreserveCustomStyle] = useState(false);

  function handleSelectTemplate(template: CVTemplateDefinition) {
    if (template.id === activeTemplateId) return;
    setTemplate(template.id, !preserveCustomStyle);
    toast.success(
      preserveCustomStyle
        ? `Switched to ${template.name} while keeping your current colors and fonts.`
        : `Switched to ${template.name} template.`
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-foreground">Select Template</h3>
        <p className="mt-1 text-xs leading-relaxed text-text-secondary">
          Switch layouts anytime without losing any of your CV information.
        </p>
      </div>

      <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-border bg-surface p-3">
        <input
          type="checkbox"
          checked={preserveCustomStyle}
          onChange={(event) => setPreserveCustomStyle(event.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-border accent-primary"
        />
        <div>
          <span className="text-xs font-medium text-foreground">
            Keep my current colors &amp; typography when switching
          </span>
          <p className="mt-0.5 text-[11px] text-text-secondary">
            Unchecked applies each template&apos;s curated default palette and font pairing.
          </p>
        </div>
      </label>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2">
        {TEMPLATE_LIST.map((template) => {
          const isSelected = template.id === activeTemplateId;
          return (
            <button
              key={template.id}
              type="button"
              onClick={() => handleSelectTemplate(template)}
              aria-pressed={isSelected}
              className={cn(
                "group relative flex flex-col overflow-hidden rounded-lg border p-2.5 text-left transition-colors",
                isSelected
                  ? "border-primary bg-accent-soft/50 ring-1 ring-primary/30"
                  : "border-border bg-surface hover:border-border-strong hover:bg-surface-muted/40"
              )}
            >
              {isSelected ? (
                <span className="absolute right-2 top-2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xs">
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
              ) : null}

              <TemplateSchematicThumbnail template={template} />

              <div className="mt-2.5 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-foreground">{template.name}</span>
                  {template.supportedFeatures.atsConscious ? (
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 text-success"
                      aria-label="ATS-conscious"
                    />
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <Badge variant="neutral" className="px-1.5 py-0 text-[10px]">
                    {TEMPLATE_CATEGORY_LABELS[template.category]}
                  </Badge>
                  <span className="text-[10px] text-text-secondary">
                    {template.layout === "two-column" ? "2-col" : "1-col"}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}