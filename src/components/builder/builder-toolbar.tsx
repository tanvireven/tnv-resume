"use client";

import {
  ArrowLeft,
  FileJson,
  Lock,
  Redo2,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExportMenu } from "@/components/builder/export/export-menu";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { brandConfig } from "@/config/brand";
import { useCVStore } from "@/features/cv/state/cv-store";
import type { TemplateId } from "@/features/cv/types/cv";
import { downloadCVBackup, readBackupFile } from "@/lib/privacy/json-backup";
import { cn } from "@/lib/utils";
import { TEMPLATE_LIST } from "@/templates/registry";

export function BuilderToolbar() {
  const document = useCVStore((state) => state.document);
  const canUndo = useCVStore((state) => state.past.length > 0);
  const canRedo = useCVStore((state) => state.future.length > 0);
  const isDirty = useCVStore((state) => state.isDirty);
  const isDemoData = useCVStore((state) => state.isDemoData);
  const isCustomizeOpen = useCVStore((state) => state.isCustomizeOpen);

  const undo = useCVStore((state) => state.undo);
  const redo = useCVStore((state) => state.redo);
  const setTemplate = useCVStore((state) => state.setTemplate);
  const setCustomizeOpen = useCVStore((state) => state.setCustomizeOpen);
  const setActiveMobileTab = useCVStore((state) => state.setActiveMobileTab);
  const loadDemoData = useCVStore((state) => state.loadDemoData);
  const importDocument = useCVStore((state) => state.importDocument);
  const clearCV = useCVStore((state) => state.clearCV);

  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [demoConfirmOpen, setDemoConfirmOpen] = useState(false);

  function handleExportJson() {
    const { filename } = downloadCVBackup(document);
    toast.success(`Backup downloaded as ${filename}`);
  }

  async function handleImportJson(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const result = await readBackupFile(file);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    importDocument(result.document);
    toast.success("CV backup imported into browser memory.");
  }

  function handleDemoClick() {
    if (isDirty && !isDemoData) {
      setDemoConfirmOpen(true);
      return;
    }
    loadDemoData(document.templateId);
    toast.success("Fictional demonstration data loaded.");
  }

  function handleToggleCustomize() {
    const next = !isCustomizeOpen;
    setCustomizeOpen(next);
    if (next) {
      setActiveMobileTab("customize");
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4">
        {/* Left: Home link & Privacy Badge */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-text-secondary" aria-hidden="true" />
            <span>{brandConfig.name}</span>
          </Link>

          <span className="hidden h-4 w-px bg-border sm:inline-block" aria-hidden="true" />

          <Badge variant="success" className="hidden sm:inline-flex">
            <Lock className="h-3 w-3" aria-hidden="true" />
            <span>Local Memory Only</span>
          </Badge>

          {isDemoData ? <Badge variant="warning">Fictional Demo Data</Badge> : null}
        </div>

        {/* Center/Right Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Quick Template Switcher */}
          <label className="sr-only" htmlFor="toolbar-template-select">
            Select CV template
          </label>
          <select
            id="toolbar-template-select"
            value={document.templateId}
            onChange={(event) => setTemplate(event.target.value as TemplateId)}
            className="h-8 rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
          >
            {TEMPLATE_LIST.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                Template: {tpl.name}
              </option>
            ))}
          </select>

          {/* Customize Design Toggle */}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            aria-label="Customize"
            aria-pressed={isCustomizeOpen}
            onClick={handleToggleCustomize}
            className={cn(
              isCustomizeOpen &&
                "border-primary bg-accent-soft text-accent-soft-foreground hover:bg-accent-soft"
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Customize</span>
          </Button>

          {/* Undo / Redo */}
          <div className="flex items-center rounded-md border border-border bg-background p-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              disabled={!canUndo}
              onClick={undo}
              aria-label="Undo last change"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              disabled={!canRedo}
              onClick={redo}
              aria-label="Redo last change"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>

          {/* Demo Data */}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            aria-label="Demo data"
            onClick={handleDemoClick}
            title="Load realistic fictional sample data"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Demo data</span>
          </Button>

          {/* JSON Backup Import / Export */}
          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportJson}
            className="hidden"
          />

          <Button
            type="button"
            variant="secondary"
            size="sm"
            aria-label="Import JSON"
            onClick={() => importInputRef.current?.click()}
            title="Import a previously downloaded JSON backup"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden xl:inline">Import JSON</span>
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            aria-label="Backup JSON"
            onClick={handleExportJson}
            title="Download your CV data as a local JSON backup"
          >
            <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden xl:inline">Backup JSON</span>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-text-secondary hover:text-error"
            onClick={() => setClearConfirmOpen(true)}
            aria-label="Clear entire CV"
            title="Clear entire CV"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>

          {/* Live PDF / DOCX / JSON Export Menu */}
          <ExportMenu />

          <ThemeToggle />
        </div>
      </div>

      {/* Honest Zero-Autosave Privacy Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-muted/50 px-4 py-1 text-[11px] text-text-secondary">
        <span>
          Your CV is not automatically saved. Download a <strong>Backup JSON</strong> before closing
          this tab if you plan to continue later.
        </span>
        <Link href="/privacy" className="font-medium text-primary hover:underline">
          Privacy details
        </Link>
      </div>

      <ConfirmDialog
        open={clearConfirmOpen}
        title="Clear entire CV?"
        description="This resets all personal information, sections, and entries to a blank document. You can still use Undo during this session."
        confirmLabel="Clear everything"
        destructive
        onConfirm={() => {
          clearCV(document.templateId);
          setClearConfirmOpen(false);
          toast.success("CV cleared.");
        }}
        onCancel={() => setClearConfirmOpen(false)}
      />

      <ConfirmDialog
        open={demoConfirmOpen}
        title="Replace your current edits with Demo Data?"
        description="You have unsaved personal edits in memory. Loading fictional demo data will replace them (you can still press Undo)."
        confirmLabel="Load demo data"
        onConfirm={() => {
          loadDemoData(document.templateId);
          setDemoConfirmOpen(false);
          toast.success("Fictional demonstration data loaded.");
        }}
        onCancel={() => setDemoConfirmOpen(false)}
      />
    </header>
  );
}