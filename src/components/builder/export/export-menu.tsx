"use client";

import {
  ChevronDown,
  Download,
  Eye,
  FileDown,
  FileJson,
  FileText,
  Loader2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { DocxNoticeDialog } from "@/components/builder/export/docx-notice-dialog";
import { ExactPdfPreviewModal } from "@/components/builder/export/exact-pdf-preview-modal";
import { Button } from "@/components/ui/button";
import { useCVStore } from "@/features/cv/state/cv-store";
import type { DocxLayoutPreference } from "@/lib/docx/export-docx";
import { downloadCVBackup } from "@/lib/privacy/json-backup";
import { getTemplateDefinition } from "@/templates/registry";

export function ExportMenu() {
  const document = useCVStore((state) => state.document);
  const templateDef = getTemplateDefinition(document.templateId);

  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [exportingType, setExportingType] = useState<"pdf" | "docx" | null>(null);
  const [docxNoticeOpen, setDocxNoticeOpen] = useState(false);
  const [exactPdfOpen, setExactPdfOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        menuContainerRef.current &&
        event.target instanceof Node &&
        !menuContainerRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    window.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  async function handleExportPdf() {
    setMenuOpen(false);
    setExportingType("pdf");
    const toastId = toast.loading("Generating searchable PDF locally...");

    try {
      const { downloadCVPdf } = await import("@/lib/pdf/export-pdf");
      const { filename } = await downloadCVPdf(document);
      toast.success(`Downloaded ${filename}`, { id: toastId });
    } catch {
      toast.error("PDF export failed. Your CV data is safe — try again.", {
        id: toastId,
        action: {
          label: "Retry",
          onClick: () => {
            void handleExportPdf();
          },
        },
      });
    } finally {
      setExportingType(null);
    }
  }

  async function executeDocxExport(preference: DocxLayoutPreference) {
    setDocxNoticeOpen(false);
    setMenuOpen(false);
    setExportingType("docx");
    const toastId = toast.loading("Building editable Word (.docx) document...");

    try {
      const { downloadCVDocx } = await import("@/lib/docx/export-docx");
      const { filename } = await downloadCVDocx(document, preference);
      toast.success(`Downloaded ${filename}`, { id: toastId });
    } catch {
      toast.error("Word DOCX export failed. Your CV data is safe — try again.", {
        id: toastId,
        action: {
          label: "Retry",
          onClick: () => {
            void executeDocxExport(preference);
          },
        },
      });
    } finally {
      setExportingType(null);
    }
  }

  function handleDocxMenuClick() {
    setMenuOpen(false);
    if (templateDef.supportedFeatures.docxMode === "native-two-column-fallback") {
      setDocxNoticeOpen(true);
      return;
    }
    void executeDocxExport("template-default");
  }

  function handleExportJsonBackup() {
    setMenuOpen(false);
    const { filename } = downloadCVBackup(document);
    toast.success(`Local backup saved as ${filename}`);
  }

  const isBusy = exportingType !== null;

  return (
    <div ref={menuContainerRef} className="relative">
      <Button
        type="button"
        variant="primary"
        size="sm"
        disabled={isBusy}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        {isBusy ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>{isBusy ? (exportingType === "pdf" ? "Exporting PDF..." : "Exporting Word...") : "Export"}</span>
        <ChevronDown className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
      </Button>

      {menuOpen ? (
        <div
          role="menu"
          aria-label="Document export formats"
          className="absolute right-0 z-40 mt-2 w-64 overflow-hidden rounded-xl border border-border bg-surface p-1.5 shadow-xl"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => void handleExportPdf()}
            className="flex w-full items-start gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-muted"
          >
            <FileDown className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-foreground">Download PDF (.pdf)</p>
              <p className="text-[11px] text-text-secondary">
                Searchable vector text · No watermark
              </p>
            </div>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              setExactPdfOpen(true);
            }}
            className="flex w-full items-start gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-muted"
          >
            <Eye className="mt-0.5 h-4 w-4 shrink-0 text-text-secondary" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-foreground">Verify Exact PDF</p>
              <p className="text-[11px] text-text-secondary">
                Inspect compiled PDF before downloading
              </p>
            </div>
          </button>

          <div className="my-1 border-t border-border" />

          <button
            type="button"
            role="menuitem"
            onClick={handleDocxMenuClick}
            className="flex w-full items-start gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-muted"
          >
            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-foreground">Download Word (.docx)</p>
              <p className="text-[11px] text-text-secondary">
                Native editable Microsoft Word file
              </p>
            </div>
          </button>

          <div className="my-1 border-t border-border" />

          <button
            type="button"
            role="menuitem"
            onClick={handleExportJsonBackup}
            className="flex w-full items-start gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-muted"
          >
            <FileJson className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-foreground">Save JSON Backup (.json)</p>
              <p className="text-[11px] text-text-secondary">
                Re-import later to resume editing
              </p>
            </div>
          </button>
        </div>
      ) : null}

      <DocxNoticeDialog
        open={docxNoticeOpen}
        templateName={templateDef.name}
        isExporting={exportingType === "docx"}
        onSelectMode={(mode) => void executeDocxExport(mode)}
        onClose={() => setDocxNoticeOpen(false)}
      />

      <ExactPdfPreviewModal
        open={exactPdfOpen}
        document={document}
        onClose={() => setExactPdfOpen(false)}
      />
    </div>
  );
}