"use client";

import { FileText, Info, X } from "lucide-react";
import { useEffect, useId } from "react";
import { Button } from "@/components/ui/button";
import type { DocxLayoutPreference } from "@/lib/docx/export-docx";

interface DocxNoticeDialogProps {
  open: boolean;
  templateName: string;
  isExporting: boolean;
  onSelectMode: (mode: Exclude<DocxLayoutPreference, "template-default">) => void;
  onClose: () => void;
}

export function DocxNoticeDialog({
  open,
  templateName,
  isExporting,
  onSelectMode,
  onClose,
}: DocxNoticeDialogProps) {
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isExporting) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, isExporting, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClick={() => {
        if (!isExporting) onClose();
      }}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-border bg-surface p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-primary">
              <Info className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id={titleId} className="text-base font-semibold text-foreground">
                Word (DOCX) Export for {templateName}
              </h2>
              <p id={descriptionId} className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                {templateName} uses a two-column visual sidebar. Because Microsoft Word, LibreOffice
                Writer, and Google Docs handle multi-column layouts differently, choose the native
                editable Word format that best fits your application:
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={isExporting}
            onClick={onClose}
            aria-label="Close Word export options"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            disabled={isExporting}
            onClick={() => onSelectMode("two-column")}
            className="flex w-full items-start gap-3 rounded-lg border border-border bg-background p-3.5 text-left transition-colors hover:border-primary hover:bg-accent-soft/40 disabled:opacity-50"
          >
            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-foreground">
                Two-Column Native Word Equivalent
              </p>
              <p className="mt-0.5 text-xs text-text-secondary">
                Uses a clean, fully editable borderless Word table with tinted sidebar shading. Best
                for visual similarity when emailing recruiters directly.
              </p>
            </div>
          </button>

          <button
            type="button"
            disabled={isExporting}
            onClick={() => onSelectMode("ats-single")}
            className="flex w-full items-start gap-3 rounded-lg border border-border bg-background p-3.5 text-left transition-colors hover:border-primary hover:bg-accent-soft/40 disabled:opacity-50"
          >
            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-foreground">
                ATS-Safe Single-Column Word (Recommended for Portals)
              </p>
              <p className="mt-0.5 text-xs text-text-secondary">
                Converts all sections into a clean linear Word document with native headings and
                bullets for maximum editability and parser clarity.
              </p>
            </div>
          </button>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isExporting}
            onClick={onClose}
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}