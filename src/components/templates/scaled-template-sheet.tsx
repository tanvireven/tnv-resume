"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CVDocument } from "@/features/cv/types/cv";
import { buildNormalizedCV } from "@/features/cv/utils/normalize-cv";
import { RenderHtmlTemplate } from "@/templates/render-html-template";
import { resolveHtmlTokens } from "@/templates/shared/template-tokens";
import { cn } from "@/lib/utils";

interface ScaledTemplateSheetProps {
  document: CVDocument;
  interactive?: boolean;
  className?: string;
}

/**
 * Renders a real HTML CV template at authentic A4/Letter pixel dimensions (794px / 816px)
 * and scales it crisply to fit any thumbnail card or preview modal width.
 */
export function ScaledTemplateSheet({
  document,
  interactive = false,
  className,
}: ScaledTemplateSheetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewModel = useMemo(() => buildNormalizedCV(document), [document]);
  const tokens = useMemo(
    () => resolveHtmlTokens(viewModel.customization),
    [viewModel.customization]
  );

  const [scale, setScale] = useState<number>(0.34);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    function updateScale() {
      const width = element?.clientWidth ?? 0;
      if (width > 0) {
        setScale(width / tokens.pageWidthPx);
      }
    }

    updateScale();

    if (typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(() => {
      updateScale();
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, [tokens.pageWidthPx]);

  const aspectRatio = `${tokens.pageWidthPx} / ${tokens.pageMinHeightPx}`;

  return (
    <div
      ref={containerRef}
      aria-hidden={!interactive || undefined}
      inert={!interactive ? true : undefined}
      className={cn(
        "relative w-full overflow-hidden rounded-xs border border-[#D1D5DB] bg-white shadow-sm",
        !interactive && "pointer-events-none select-none",
        className
      )}
      style={{ aspectRatio }}
    >
      <div
        style={{
          width: `${tokens.pageWidthPx}px`,
          minHeight: `${tokens.pageMinHeightPx}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        <RenderHtmlTemplate viewModel={viewModel} />
      </div>
    </div>
  );
}