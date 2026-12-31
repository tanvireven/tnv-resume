"use client";

import { useEffect, useId, useRef, useState } from "react";
import { PreviewToolbar } from "@/components/builder/preview/preview-toolbar";
import type { FitMode } from "@/features/cv/state/cv-store";
import type { PageSize } from "@/features/cv/types/cv";

interface FullscreenPreviewModalProps {
  open: boolean;
  templateName: string;
  pageSize: PageSize;
  pageWidthPx: number;
  pageHeightPx: number;
  pageCount: number;
  onClose: () => void;
  onPrint: () => void;
  renderPages: (scale: number) => React.ReactNode;
}

export function FullscreenPreviewModal({
  open,
  templateName,
  pageSize,
  pageWidthPx,
  pageHeightPx,
  pageCount,
  onClose,
  onPrint,
  renderPages,
}: FullscreenPreviewModalProps) {
  const titleId = useId();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const [fitMode, setFitMode] = useState<FitMode>("fit-page");
  const [customZoom, setCustomZoom] = useState<number>(1);
  const [viewportSize, setViewportSize] = useState<{ width: number; height: number }>({
    width: 1000,
    height: 820,
  });

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const el = scrollContainerRef.current;
    if (!el) return;

    function updateMetrics() {
      if (!el) return;
      setViewportSize({
        width: el.clientWidth,
        height: el.clientHeight,
      });
    }

    const frame = window.requestAnimationFrame(updateMetrics);

    if (typeof ResizeObserver === "undefined") {
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new ResizeObserver(updateMetrics);
    observer.observe(el);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [open]);

  if (!open) return null;

  const availW = Math.max(240, viewportSize.width - 48);
  const availH = Math.max(280, viewportSize.height - 64);
  const fitWidthScale = Math.min(1.4, Math.max(0.35, availW / pageWidthPx));
  const fitPageScale = Math.min(1.4, Math.max(0.35, Math.min(availW / pageWidthPx, availH / pageHeightPx)));

  const effectiveScale =
    fitMode === "fit-width"
      ? fitWidthScale
      : fitMode === "fit-page"
        ? fitPageScale
        : customZoom;

  function handleZoomIn() {
    const next = Math.min(1.6, Number((effectiveScale + 0.1).toFixed(2)));
    setCustomZoom(next);
    setFitMode("custom");
  }

  function handleZoomOut() {
    const next = Math.max(0.4, Number((effectiveScale - 0.1).toFixed(2)));
    setCustomZoom(next);
    setFitMode("custom");
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-background/95 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <span id={titleId} className="sr-only">
        Full-screen CV preview — {templateName}
      </span>

      <PreviewToolbar
        templateName={templateName}
        pageSize={pageSize}
        pageCount={pageCount}
        effectiveScale={effectiveScale}
        fitMode={fitMode}
        isFullscreen
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onSetFitMode={(mode) => {
          setFitMode(mode);
          if (mode === "fit-width") setCustomZoom(fitWidthScale);
          if (mode === "fit-page") setCustomZoom(fitPageScale);
        }}
        onToggleFullscreen={onClose}
        onPrint={onPrint}
      />

      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-auto bg-surface-muted/70 px-4 py-6 sm:px-8"
      >
        <div className="flex flex-col items-center gap-6">{renderPages(effectiveScale)}</div>
      </div>
    </div>
  );
}