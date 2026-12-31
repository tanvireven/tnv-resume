"use client";

import { Eye, FileText, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "next/navigation";
import * as React from "react";
import { useEffect, useRef } from "react";
import { BuilderToolbar } from "@/components/builder/builder-toolbar";
import { CustomizationPanel } from "@/components/builder/customization/customization-panel";
import { ActiveSectionEditor } from "@/components/builder/editor/active-section-editor";
import { PaginatedLivePreview } from "@/components/builder/preview/paginated-live-preview";
import { SectionSidebar } from "@/components/builder/section-sidebar";
import { Button } from "@/components/ui/button";
import { useCVStore, type MobileTab } from "@/features/cv/state/cv-store";
import { useBeforeUnload } from "@/hooks/use-before-unload";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { cn } from "@/lib/utils";
import { isValidTemplateId } from "@/templates/registry";

interface PreviewBoundaryState {
  hasError: boolean;
}

class PreviewErrorBoundary extends React.Component<
  { children: React.ReactNode },
  PreviewBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): PreviewBoundaryState {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full flex-col items-center justify-center p-6 text-center">
          <p className="text-sm font-semibold text-foreground">Preview interrupted</p>
          <p className="mt-1 text-xs text-text-secondary">
            Your CV data is safe in memory. Click below to reload the preview pane.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() => this.setState({ hasError: false })}
          >
            Reload preview
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}

const MOBILE_TABS: readonly { id: MobileTab; label: string; icon: typeof FileText }[] = [
  { id: "edit", label: "Edit", icon: FileText },
  { id: "preview", label: "Preview", icon: Eye },
  { id: "customize", label: "Customize", icon: SlidersHorizontal },
] as const;

export function BuilderWorkspace() {
  const searchParams = useSearchParams();
  const appliedParamRef = useRef<string | null>(null);

  const isDirty = useCVStore((state) => state.isDirty);
  const activeMobileTab = useCVStore((state) => state.activeMobileTab);
  const isCustomizeOpen = useCVStore((state) => state.isCustomizeOpen);
  const setActiveMobileTab = useCVStore((state) => state.setActiveMobileTab);
  const setCustomizeOpen = useCVStore((state) => state.setCustomizeOpen);
  const undo = useCVStore((state) => state.undo);
  const redo = useCVStore((state) => state.redo);

  useBeforeUnload(isDirty);
  useKeyboardShortcuts({ onUndo: undo, onRedo: redo });

  useEffect(() => {
    const paramTemplate = searchParams.get("template");
    if (isValidTemplateId(paramTemplate) && appliedParamRef.current !== paramTemplate) {
      appliedParamRef.current = paramTemplate;
      const store = useCVStore.getState();
      if (store.document.templateId !== paramTemplate) {
        store.setTemplate(paramTemplate, true);
      }
    }
  }, [searchParams]);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background print:h-auto print:overflow-visible">
      <div className="print:hidden">
        <BuilderToolbar />
      </div>

      {/* Mobile Tab Switcher (< lg) */}
      <div
        role="tablist"
        aria-label="Builder workspace views"
        className="print:hidden grid grid-cols-3 border-b border-border bg-surface lg:hidden"
      >
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeMobileTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveMobileTab(tab.id);
                setCustomizeOpen(tab.id === "customize");
              }}
              className={cn(
                "flex items-center justify-center gap-1.5 border-b-2 py-2.5 text-xs font-medium transition-colors",
                active
                  ? "border-primary text-primary"
                  : "border-transparent text-text-secondary hover:text-foreground"
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Desktop 3-Pane Workspace (>= lg) */}
      <div className="hidden min-h-0 flex-1 lg:grid lg:grid-cols-[248px_minmax(0,1fr)_minmax(420px,46%)] print:block">
        <div className="print:hidden min-h-0 overflow-hidden">
          <SectionSidebar />
        </div>

        <section
          aria-label={isCustomizeOpen ? "CV customization panel" : "CV section editor"}
          className="print:hidden min-h-0 overflow-y-auto border-r border-border bg-background p-6"
        >
          <div className="mx-auto max-w-2xl pb-12">
            {isCustomizeOpen ? (
              <CustomizationPanel
                showBackToEditor
                onBackToEditor={() => setCustomizeOpen(false)}
              />
            ) : (
              <ActiveSectionEditor />
            )}
          </div>
        </section>

        <section
          aria-label="Live CV preview"
          className="min-h-0 overflow-hidden print:overflow-visible"
        >
          <PreviewErrorBoundary>
            <PaginatedLivePreview />
          </PreviewErrorBoundary>
        </section>
      </div>

      {/* Mobile Tab Content (< lg) */}
      <div className="print:hidden min-h-0 flex-1 overflow-y-auto lg:hidden">
        {activeMobileTab === "edit" ? (
          <div className="space-y-4 p-4 pb-12">
            <details className="rounded-lg border border-border bg-surface">
              <summary className="cursor-pointer px-4 py-2.5 text-xs font-semibold text-foreground">
                Sections &amp; Reordering
              </summary>
              <div className="max-h-72 overflow-y-auto border-t border-border">
                <SectionSidebar />
              </div>
            </details>

            <div className="rounded-lg border border-border bg-surface p-4">
              <ActiveSectionEditor />
            </div>
          </div>
        ) : null}

        {activeMobileTab === "preview" ? (
          <div className="h-full">
            <PreviewErrorBoundary>
              <PaginatedLivePreview />
            </PreviewErrorBoundary>
          </div>
        ) : null}

        {activeMobileTab === "customize" ? (
          <div className="p-4 pb-12">
            <div className="rounded-lg border border-border bg-surface p-4">
              <CustomizationPanel />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}