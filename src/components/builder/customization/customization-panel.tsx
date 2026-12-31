"use client";

import {
  ArrowLeft,
  LayoutGrid,
  LayoutTemplate,
  Palette,
  Redo2,
  RotateCcw,
  Type,
  Undo2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ColorCustomizationSection } from "@/components/builder/customization/color-customization-section";
import { LayoutCustomizationSection } from "@/components/builder/customization/layout-customization-section";
import { TemplateSelectorSection } from "@/components/builder/customization/template-selector-section";
import { TypographyCustomizationSection } from "@/components/builder/customization/typography-customization-section";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useCVStore } from "@/features/cv/state/cv-store";
import { cn } from "@/lib/utils";
import { getTemplateDefinition } from "@/templates/registry";

type CustomizeTabId = "templates" | "colors" | "typography" | "layout";

const CUSTOMIZE_TABS: readonly {
  id: CustomizeTabId;
  label: string;
  icon: typeof Palette;
}[] = [
  { id: "templates", label: "Templates", icon: LayoutTemplate },
  { id: "colors", label: "Colors", icon: Palette },
  { id: "typography", label: "Typography", icon: Type },
  { id: "layout", label: "Layout", icon: LayoutGrid },
] as const;

interface CustomizationPanelProps {
  showBackToEditor?: boolean;
  onBackToEditor?: () => void;
}

export function CustomizationPanel({
  showBackToEditor = false,
  onBackToEditor,
}: CustomizationPanelProps) {
  const templateId = useCVStore((state) => state.document.templateId);
  const canUndo = useCVStore((state) => state.past.length > 0);
  const canRedo = useCVStore((state) => state.future.length > 0);
  const undo = useCVStore((state) => state.undo);
  const redo = useCVStore((state) => state.redo);
  const resetCustomization = useCVStore((state) => state.resetCustomization);

  const [activeTab, setActiveTab] = useState<CustomizeTabId>("colors");
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const templateDef = getTemplateDefinition(templateId);

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Customize Design
          </h2>
          <p className="mt-0.5 text-xs text-text-secondary">
            Styling <strong className="text-foreground">{templateDef.name}</strong> · Changes
            update the live preview immediately.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            disabled={!canUndo}
            onClick={undo}
            aria-label="Undo style change"
            title="Undo"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            disabled={!canRedo}
            onClick={redo}
            aria-label="Redo style change"
            title="Redo"
          >
            <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setResetConfirmOpen(true)}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset style</span>
          </Button>
          {showBackToEditor && onBackToEditor ? (
            <Button type="button" variant="primary" size="sm" onClick={onBackToEditor}>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Editor</span>
            </Button>
          ) : null}
        </div>
      </div>

      {/* Category Tabs */}
      <div
        role="tablist"
        aria-label="Customization categories"
        className="grid grid-cols-4 gap-1 rounded-lg border border-border bg-surface-muted/70 p-1"
      >
        {CUSTOMIZE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition-colors",
                active
                  ? "bg-surface text-foreground shadow-2xs"
                  : "text-text-secondary hover:text-foreground"
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Category Panel */}
      <div className="pt-1">
        {activeTab === "templates" ? <TemplateSelectorSection /> : null}
        {activeTab === "colors" ? <ColorCustomizationSection /> : null}
        {activeTab === "typography" ? <TypographyCustomizationSection /> : null}
        {activeTab === "layout" ? <LayoutCustomizationSection /> : null}
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        title={`Reset ${templateDef.name} styling to defaults?`}
        description="This restores the default colors, typography, margins, and layout toggles for the active template. All of your CV content stays completely intact."
        confirmLabel="Reset customization"
        destructive
        onConfirm={() => {
          resetCustomization();
          setResetConfirmOpen(false);
          toast.success(`Styling reset to ${templateDef.name} defaults.`);
        }}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </div>
  );
}