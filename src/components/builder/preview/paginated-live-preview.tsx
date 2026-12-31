"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FullscreenPreviewModal } from "@/components/builder/preview/fullscreen-preview-modal";
import { PreviewToolbar } from "@/components/builder/preview/preview-toolbar";
import { useCVStore } from "@/features/cv/state/cv-store";
import { buildNormalizedCV } from "@/features/cv/utils/normalize-cv";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import {
  paginateBlocks,
  paginateTwoColumnBlocks,
  type MeasurableBlock,
  type TwoColumnPageSlice,
} from "@/lib/pagination/paginate-blocks";
import { getTemplateDefinition } from "@/templates/registry";
import {
  buildDocumentBlockPlan,
  type DocumentBlock,
} from "@/templates/shared/document-blocks";
import { resolveHtmlTokens } from "@/templates/shared/template-tokens";

interface PaginationLayoutResult {
  singlePages: string[][];
  twoColumnPages: TwoColumnPageSlice[];
}

function renderBlockStack(
  blockIds: readonly string[],
  blockMap: ReadonlyMap<string, DocumentBlock>
) {
  return blockIds.map((id, idx) => {
    const block = blockMap.get(id);
    if (!block) return null;
    return (
      <div
        key={id}
        style={{
          marginTop: idx === 0 ? "0px" : `${block.spaceBefore}px`,
        }}
      >
        {block.render()}
      </div>
    );
  });
}

export function PaginatedLivePreview() {
  const document = useCVStore((state) => state.document);
  const zoom = useCVStore((state) => state.zoom);
  const fitMode = useCVStore((state) => state.fitMode);
  const setZoom = useCVStore((state) => state.setZoom);
  const setFitMode = useCVStore((state) => state.setFitMode);

  // Light 120ms debounce keeps rapid editor typing responsive while updating live preview smoothly
  const debouncedDocument = useDebouncedValue(document, 120);
  const viewModel = useMemo(() => buildNormalizedCV(debouncedDocument), [debouncedDocument]);
  const templateDef = getTemplateDefinition(viewModel.templateId);
  const tokens = useMemo(
    () => resolveHtmlTokens(viewModel.customization),
    [viewModel.customization]
  );
  const blockPlan = useMemo(() => buildDocumentBlockPlan(viewModel), [viewModel]);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const measurerRef = useRef<HTMLDivElement | null>(null);

  const [viewportSize, setViewportSize] = useState<{ width: number; height: number }>({
    width: 560,
    height: 760,
  });
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  // Fallback pagination before real DOM layout measurement completes (also ensures clean jsdom rendering)
  const fallbackPagination = useMemo<PaginationLayoutResult>(() => {
    if (blockPlan.layout === "two-column") {
      return {
        singlePages: [],
        twoColumnPages: [
          {
            pageNumber: 1,
            sidebarBlockIds: blockPlan.sidebarBlocks.map((b) => b.id),
            mainBlockIds: blockPlan.mainBlocks.map((b) => b.id),
          },
        ],
      };
    }
    return {
      singlePages: [blockPlan.singleBlocks.map((b) => b.id)],
      twoColumnPages: [],
    };
  }, [blockPlan]);

  const [measuredPagination, setMeasuredPagination] = useState<PaginationLayoutResult | null>(null);

  const sidebarPaddingPx = Math.max(24, tokens.pagePaddingPx - 12);
  const singleContentHeight = tokens.pageMinHeightPx - tokens.pagePaddingPx * 2;
  const sidebarContentHeight = tokens.pageMinHeightPx - sidebarPaddingPx * 2;
  const mainContentHeight = tokens.pageMinHeightPx - tokens.pagePaddingPx * 2;

  // Measure atomic blocks inside off-screen exact-width container and compute deterministic pages
  const measureAndPaginate = useCallback(() => {
    const container = measurerRef.current;
    if (!container) return;

    const readBlocks = (blocks: readonly DocumentBlock[], colAttr: string): MeasurableBlock[] => {
      const measured: MeasurableBlock[] = [];
      let totalMeasuredHeight = 0;

      for (const block of blocks) {
        const el = container.querySelector<HTMLElement>(
          `[data-measure-col="${colAttr}"][data-measure-id="${CSS.escape(block.id)}"]`
        );
        const height = el ? el.getBoundingClientRect().height : 0;
        totalMeasuredHeight += height;
        measured.push({
          id: block.id,
          height,
          spaceBefore: block.spaceBefore,
          keepWithNext: block.keepWithNext,
        });
      }

      // In non-layout environments (e.g. jsdom), heights are 0 — return empty signal to use fallback
      if (totalMeasuredHeight <= 0) {
        return [];
      }

      return measured;
    };

    if (blockPlan.layout === "two-column") {
      const sidebarMeasured = readBlocks(blockPlan.sidebarBlocks, "sidebar");
      const mainMeasured = readBlocks(blockPlan.mainBlocks, "main");
      if (sidebarMeasured.length === 0 && mainMeasured.length === 0) {
        return;
      }
      const slices = paginateTwoColumnBlocks(
        sidebarMeasured,
        mainMeasured,
        sidebarContentHeight,
        mainContentHeight
      );
      setMeasuredPagination({ singlePages: [], twoColumnPages: slices });
      return;
    }

    const singleMeasured = readBlocks(blockPlan.singleBlocks, "single");
    if (singleMeasured.length === 0) {
      return;
    }
    const pages = paginateBlocks(singleMeasured, singleContentHeight);
    setMeasuredPagination({ singlePages: pages, twoColumnPages: [] });
  }, [blockPlan, singleContentHeight, sidebarContentHeight, mainContentHeight]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      measureAndPaginate();
    });

    // Re-measure once web fonts finish loading so glyph heights match final render
    let active = true;
    if (typeof window.document !== "undefined" && "fonts" in window.document) {
      void window.document.fonts.ready.then(() => {
        if (active) {
          measureAndPaginate();
        }
      });
    }

    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
    };
  }, [measureAndPaginate]);

  // Track viewport size for Fit-to-Width & Fit-to-Page scaling
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    function updateSize() {
      if (!el) return;
      setViewportSize({
        width: el.clientWidth,
        height: el.clientHeight,
      });
    }

    const frame = window.requestAnimationFrame(updateSize);

    if (typeof ResizeObserver === "undefined") {
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new ResizeObserver(updateSize);
    observer.observe(el);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  // Choose measured pagination when it matches current layout mode; otherwise use safe fallback
  const activePagination = useMemo(() => {
    if (!measuredPagination) return fallbackPagination;
    if (blockPlan.layout === "two-column") {
      return measuredPagination.twoColumnPages.length > 0
        ? measuredPagination
        : fallbackPagination;
    }
    return measuredPagination.singlePages.length > 0 ? measuredPagination : fallbackPagination;
  }, [measuredPagination, fallbackPagination, blockPlan.layout]);

  const pageCount =
    !viewModel.hasAnyContent
      ? 1
      : blockPlan.layout === "two-column"
        ? activePagination.twoColumnPages.length
        : activePagination.singlePages.length;

  const availW = Math.max(240, viewportSize.width - 32);
  const availH = Math.max(280, viewportSize.height - 64);

  const fitWidthScale = Math.min(1.15, Math.max(0.32, availW / tokens.pageWidthPx));
  const fitPageScale = Math.min(
    1.15,
    Math.max(0.32, Math.min(availW / tokens.pageWidthPx, availH / tokens.pageMinHeightPx))
  );

  const effectiveScale =
    fitMode === "fit-width"
      ? fitWidthScale
      : fitMode === "fit-page"
        ? fitPageScale
        : zoom;

  const singleBlockMap = useMemo(
    () => new Map(blockPlan.singleBlocks.map((b) => [b.id, b])),
    [blockPlan.singleBlocks]
  );
  const sidebarBlockMap = useMemo(
    () => new Map(blockPlan.sidebarBlocks.map((b) => [b.id, b])),
    [blockPlan.sidebarBlocks]
  );
  const mainBlockMap = useMemo(
    () => new Map(blockPlan.mainBlocks.map((b) => [b.id, b])),
    [blockPlan.mainBlocks]
  );

  const { colors, layout } = viewModel.customization;
  const sidebarPercent = layout.sidebarRatio;
  const mainPercent = 100 - sidebarPercent;

  const renderPageSheets = useCallback(
    (scale: number) => {
      if (!viewModel.hasAnyContent) {
        return (
          <div
            className="mx-auto flex flex-col items-center justify-center rounded-xs border border-[#D1D5DB] bg-white p-10 text-center text-[#6B7280] shadow-md"
            style={{
              width: `${tokens.pageWidthPx * scale}px`,
              height: `${tokens.pageMinHeightPx * scale}px`,
            }}
          >
            <p className="text-sm font-semibold text-[#111827]">
              {templateDef.name} template ready
            </p>
            <p className="mt-1.5 max-w-xs text-xs leading-relaxed">
              Enter your information on the left or click <strong>Demo data</strong> in the top
              toolbar to inspect multi-page {layout.pageSize === "a4" ? "A4" : "US Letter"}{" "}
              pagination.
            </p>
          </div>
        );
      }

      if (blockPlan.layout === "two-column") {
        return activePagination.twoColumnPages.map((slice) => (
          <div key={`page-${slice.pageNumber}`} className="cv-print-sheet-wrapper flex flex-col items-center">
            <div
              className="cv-print-sheet overflow-hidden rounded-xs border border-[#D1D5DB] bg-white shadow-md"
              style={{
                width: `${tokens.pageWidthPx * scale}px`,
                height: `${tokens.pageMinHeightPx * scale}px`,
              }}
            >
              <article
                aria-label={`CV preview page ${slice.pageNumber} of ${activePagination.twoColumnPages.length}`}
                data-preview-page={slice.pageNumber}
                data-template-id={viewModel.templateId}
                data-template-layout="two-column"
                className="cv-print-sheet-inner grid"
                style={{
                  width: `${tokens.pageWidthPx}px`,
                  height: `${tokens.pageMinHeightPx}px`,
                  gridTemplateColumns: `${sidebarPercent}% ${mainPercent}%`,
                  backgroundColor: colors.background,
                  color: colors.body,
                  fontFamily: tokens.bodyFont,
                  fontSize: `${tokens.bodySizePx}px`,
                  lineHeight: tokens.lineHeight,
                  letterSpacing: tokens.letterSpacing,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                }}
              >
                <aside
                  className="border-r border-black/5"
                  style={{
                    backgroundColor: colors.sidebar,
                    padding: `${sidebarPaddingPx}px`,
                  }}
                >
                  {renderBlockStack(slice.sidebarBlockIds, sidebarBlockMap)}
                </aside>
                <div style={{ padding: `${tokens.pagePaddingPx}px` }}>
                  {renderBlockStack(slice.mainBlockIds, mainBlockMap)}
                </div>
              </article>
            </div>
            <span className="print:hidden mt-1.5 font-mono text-[10px] text-text-secondary">
              Page {slice.pageNumber} of {activePagination.twoColumnPages.length}
            </span>
          </div>
        ));
      }

      return activePagination.singlePages.map((pageBlockIds, pageIdx) => {
        const pageNumber = pageIdx + 1;
        return (
          <div key={`page-${pageNumber}`} className="cv-print-sheet-wrapper flex flex-col items-center">
            <div
              className="cv-print-sheet overflow-hidden rounded-xs border border-[#D1D5DB] bg-white shadow-md"
              style={{
                width: `${tokens.pageWidthPx * scale}px`,
                height: `${tokens.pageMinHeightPx * scale}px`,
              }}
            >
              <article
                aria-label={`CV preview page ${pageNumber} of ${activePagination.singlePages.length}`}
                data-preview-page={pageNumber}
                data-template-id={viewModel.templateId}
                data-template-layout="single-column"
                className="cv-print-sheet-inner"
                style={{
                  width: `${tokens.pageWidthPx}px`,
                  height: `${tokens.pageMinHeightPx}px`,
                  backgroundColor: colors.background,
                  color: colors.body,
                  fontFamily: tokens.bodyFont,
                  fontSize: `${tokens.bodySizePx}px`,
                  lineHeight: tokens.lineHeight,
                  letterSpacing: tokens.letterSpacing,
                  padding: `${tokens.pagePaddingPx}px`,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                }}
              >
                {renderBlockStack(pageBlockIds, singleBlockMap)}
              </article>
            </div>
            <span className="print:hidden mt-1.5 font-mono text-[10px] text-text-secondary">
              Page {pageNumber} of {activePagination.singlePages.length}
            </span>
          </div>
        );
      });
    },
    [
      viewModel.hasAnyContent,
      viewModel.templateId,
      tokens,
      templateDef.name,
      layout.pageSize,
      blockPlan.layout,
      activePagination,
      sidebarPercent,
      mainPercent,
      colors,
      sidebarPaddingPx,
      sidebarBlockMap,
      mainBlockMap,
      singleBlockMap,
    ]
  );

  function handleZoomIn() {
    setZoom(Math.min(1.6, Number((effectiveScale + 0.1).toFixed(2))));
  }

  function handleZoomOut() {
    setZoom(Math.max(0.4, Number((effectiveScale - 0.1).toFixed(2))));
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="relative flex h-full flex-col bg-surface-muted/60">
      <PreviewToolbar
        templateName={templateDef.name}
        pageSize={layout.pageSize}
        pageCount={pageCount}
        effectiveScale={effectiveScale}
        fitMode={fitMode}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onSetFitMode={setFitMode}
        onToggleFullscreen={() => setFullscreenOpen(true)}
        onPrint={handlePrint}
      />

      {/* Off-screen exact-width DOM measurer (hidden from visual flow & assistive tech) */}
      <div
        ref={measurerRef}
        aria-hidden="true"
        className="print:hidden pointer-events-none fixed left-[-99999px] top-0 opacity-0"
        style={{
          width: `${tokens.pageWidthPx}px`,
          fontFamily: tokens.bodyFont,
          fontSize: `${tokens.bodySizePx}px`,
          lineHeight: tokens.lineHeight,
          letterSpacing: tokens.letterSpacing,
        }}
      >
        {blockPlan.layout === "two-column" ? (
          <div
            className="grid"
            style={{
              width: `${tokens.pageWidthPx}px`,
              gridTemplateColumns: `${sidebarPercent}% ${mainPercent}%`,
            }}
          >
            <div style={{ padding: `${sidebarPaddingPx}px` }}>
              {blockPlan.sidebarBlocks.map((block) => (
                <div
                  key={block.id}
                  data-measure-col="sidebar"
                  data-measure-id={block.id}
                  className="flow-root"
                >
                  {block.render()}
                </div>
              ))}
            </div>
            <div style={{ padding: `${tokens.pagePaddingPx}px` }}>
              {blockPlan.mainBlocks.map((block) => (
                <div
                  key={block.id}
                  data-measure-col="main"
                  data-measure-id={block.id}
                  className="flow-root"
                >
                  {block.render()}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ width: `${tokens.pageWidthPx}px`, padding: `${tokens.pagePaddingPx}px` }}>
            {blockPlan.singleBlocks.map((block) => (
              <div
                key={block.id}
                data-measure-col="single"
                data-measure-id={block.id}
                className="flow-root"
              >
                {block.render()}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Scrollable Multi-Page Document Viewport */}
      <div
        ref={viewportRef}
        className="cv-print-root flex-1 overflow-auto px-3 py-5 sm:px-5"
      >
        <div className="flex flex-col items-center gap-6">{renderPageSheets(effectiveScale)}</div>
      </div>

      <FullscreenPreviewModal
        open={fullscreenOpen}
        templateName={templateDef.name}
        pageSize={layout.pageSize}
        pageWidthPx={tokens.pageWidthPx}
        pageHeightPx={tokens.pageMinHeightPx}
        pageCount={pageCount}
        onClose={() => setFullscreenOpen(false)}
        onPrint={handlePrint}
        renderPages={renderPageSheets}
      />
    </div>
  );
}