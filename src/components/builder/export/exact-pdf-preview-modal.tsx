"use client";

import { AlertCircle, Download, Loader2, RotateCcw, X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import type { CVDocument } from "@/features/cv/types/cv";

interface ExactPdfPreviewModalProps {
  open: boolean;
  document: CVDocument;
  onClose: () => void;
}

interface CompiledPdfState {
  status: "loading" | "ready" | "error";
  blobUrl: string | null;
  filename: string;
  sizeKb: number;
  errorMessage: string | null;
}

function ExactPdfPreviewContent({
  document,
  onClose,
}: {
  document: CVDocument;
  onClose: () => void;
}) {
  const titleId = useId();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<CompiledPdfState>({
    status: "loading",
    blobUrl: null,
    filename: "TNV_Resume_CV.pdf",
    sizeKb: 0,
    errorMessage: null,
  });

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    const previousOverflow = window.document.body.style.overflow;
    window.document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;

    async function compile() {
      try {
        const { generateCVPdfBlob } = await import("@/lib/pdf/export-pdf");
        const { blob, filename } = await generateCVPdfBlob(document);
        createdUrl = URL.createObjectURL(blob);

        if (!active) {
          URL.revokeObjectURL(createdUrl);
          return;
        }

        setState({
          status: "ready",
          blobUrl: createdUrl,
          filename,
          sizeKb: Math.max(1, Math.round(blob.size / 1024)),
          errorMessage: null,
        });
      } catch {
        if (!active) return;
        setState({
          status: "error",
          blobUrl: null,
          filename: "TNV_Resume_CV.pdf",
          sizeKb: 0,
          errorMessage:
            "Could not compile the exact PDF preview in this browser session. Please retry or download directly.",
        });
      }
    }

    void compile();

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [document, attempt]);

  function handleRetry() {
    setState({
      status: "loading",
      blobUrl: null,
      filename: "TNV_Resume_CV.pdf",
      sizeKb: 0,
      errorMessage: null,
    });
    setAttempt((prev) => prev + 1);
  }

  function handleDownloadCurrentBlob() {
    if (!state.blobUrl) return;
    const anchor = window.document.createElement("a");
    anchor.href = state.blobUrl;
    anchor.download = state.filename;
    anchor.rel = "noopener";
    window.document.body.appendChild(anchor);
    anchor.click();
    window.document.body.removeChild(anchor);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div
        className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
          <div>
            <h2 id={titleId} className="text-base font-semibold text-foreground">
              Exact Compiled PDF Preview
            </h2>
            <p className="text-xs text-text-secondary">
              {state.status === "ready"
                ? `${state.filename} · ${state.sizeKb} KB · Compiled locally in browser memory`
                : "Inspecting the exact vector PDF output before download"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {state.status === "ready" ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleDownloadCurrentBlob}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download PDF</span>
              </Button>
            ) : null}

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onClose}
              aria-label="Close exact PDF preview"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div className="relative flex-1 bg-surface-muted/70">
          {state.status === "loading" ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden="true" />
              <p className="text-sm font-medium text-foreground">Compiling searchable PDF...</p>
              <p className="max-w-xs text-xs text-text-secondary">
                Embedding self-hosted fonts and laying out pages locally on your device.
              </p>
            </div>
          ) : state.status === "error" ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
              <AlertCircle className="h-8 w-8 text-error" aria-hidden="true" />
              <p className="text-sm font-semibold text-foreground">PDF compilation interrupted</p>
              <p className="max-w-sm text-xs text-text-secondary">{state.errorMessage}</p>
              <Button type="button" variant="secondary" size="sm" onClick={handleRetry}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry compilation</span>
              </Button>
            </div>
          ) : state.blobUrl ? (
            <iframe
              src={state.blobUrl}
              title="Exact compiled PDF document preview"
              className="h-full w-full border-0 bg-white"
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function ExactPdfPreviewModal({ open, document, onClose }: ExactPdfPreviewModalProps) {
  if (!open) return null;
  return <ExactPdfPreviewContent document={document} onClose={onClose} />;
}