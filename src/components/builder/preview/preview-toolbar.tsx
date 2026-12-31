"use client";

import {
  Maximize2,
  Minimize2,
  Printer,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { FitMode } from "@/features/cv/state/cv-store";
import type { PageSize } from "@/features/cv/types/cv";
import { cn } from "@/lib/utils";

interface PreviewToolbarProps {
  templateName: string;
  pageSize: PageSize;
  pageCount: number;
  effectiveScale: number;
  fitMode: FitMode;
  isFullscreen?: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onSetFitMode: (mode: FitMode) => void;
  onToggleFullscreen: () => void;
  onPrint?: () => void;
}

export function PreviewToolbar({
  templateName,
  pageSize,
  pageCount,
  effectiveScale,
  fitMode,
  isFullscreen = false,
  onZoomIn,
  onZoomOut,
  onSetFitMode,
  onToggleFullscreen,
  onPrint,
}: PreviewToolbarProps) {
  const percent = Math.round(effectiveScale * 100);

  return (
    <div className="print:hidden flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-3 py-2 text-xs">
      {/* Left: Template Name, Format & Page Count */}
      <div className="flex items-center gap-2">
        <span className="font-semibold text-foreground">{templateName}</span>
        <Badge variant="neutral" className="font-mono text-[10px] uppercase">
          {pageSize === "a4" ? "A4" : "Letter"}
        </Badge>
        <Badge variant="default" aria-live="polite" className="font-mono text-[10px]">
          {pageCount} {pageCount === 1 ? "page" : "pages"}
        </Badge>
      </div>

      {/* Right: Zoom, Fit Modes, Print & Fullscreen */}
      <div className="flex flex-wrap items-center gap-1.5">
        <div
          className="inline-flex items-center rounded-md border border-border bg-background p-0.5"
          role="group"
          aria-label="Preview zoom controls"
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            disabled={effectiveScale <= 0.41}
            onClick={onZoomOut}
            aria-label="Zoom out preview"
            title="Zoom out"
          >
            <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <span
            className="min-w-[42px] px-1 text-center font-mono text-[11px] font-medium text-foreground"
            aria-label={`Preview zoom ${percent} percent`}
          >
            {percent}%
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            disabled={effectiveScale >= 1.59}
            onClick={onZoomIn}
            aria-label="Zoom in preview"
            title="Zoom in"
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>

        <div
          className="hidden items-center rounded-md border border-border bg-background p-0.5 sm:inline-flex"
          role="group"
          aria-label="Preview fit mode"
        >
          <button
            type="button"
            aria-pressed={fitMode === "fit-width"}
            onClick={() => onSetFitMode("fit-width")}
            className={cn(
              "rounded px-2 py-1 text-[11px] font-medium transition-colors",
              fitMode === "fit-width"
                ? "bg-surface text-foreground shadow-2xs"
                : "text-text-secondary hover:text-foreground"
            )}
          >
            Fit width
          </button>
          <button
            type="button"
            aria-pressed={fitMode === "fit-page"}
            onClick={() => onSetFitMode("fit-page")}
            className={cn(
              "rounded px-2 py-1 text-[11px] font-medium transition-colors",
              fitMode === "fit-page"
                ? "bg-surface text-foreground shadow-2xs"
                : "text-text-secondary hover:text-foreground"
            )}
          >
            Fit page
          </button>
        </div>

        {onPrint ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={onPrint}
            aria-label="Open browser print preview"
            title="Print view"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        ) : null}

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? "Exit full-screen preview" : "Open full-screen preview"}
          title={isFullscreen ? "Exit full-screen (Esc)" : "Full-screen preview"}
        >
          {isFullscreen ? (
            <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </Button>
      </div>
    </div>
  );
}