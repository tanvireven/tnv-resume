"use client";

import {
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  Grid2x2,
  Info,
  List,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ScaledTemplateSheet } from "@/components/templates/scaled-template-sheet";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FONT_MAP } from "@/config/palettes";
import { createDemoCVDocument } from "@/features/cv/defaults/demo-cv";
import { useCVStore } from "@/features/cv/state/cv-store";
import type {
  CVTemplateDefinition,
  TemplateCategory,
  TemplateId,
} from "@/features/cv/types/cv";
import { cn } from "@/lib/utils";
import { TEMPLATE_CATEGORY_LABELS, TEMPLATE_LIST } from "@/templates/registry";

type LayoutFilter = "all" | "single-column" | "two-column";
type ViewMode = "grid" | "list";

const CATEGORY_FILTER_OPTIONS: readonly { id: "all" | TemplateCategory; label: string }[] = [
  { id: "all", label: "All Categories" },
  { id: "traditional", label: TEMPLATE_CATEGORY_LABELS.traditional },
  { id: "modern", label: TEMPLATE_CATEGORY_LABELS.modern },
  { id: "minimal", label: TEMPLATE_CATEGORY_LABELS.minimal },
  { id: "executive", label: TEMPLATE_CATEGORY_LABELS.executive },
  { id: "technical", label: TEMPLATE_CATEGORY_LABELS.technical },
  { id: "creative", label: TEMPLATE_CATEGORY_LABELS.creative },
  { id: "academic", label: TEMPLATE_CATEGORY_LABELS.academic },
  { id: "entry-level", label: TEMPLATE_CATEGORY_LABELS["entry-level"] },
] as const;

export function TemplateGalleryClient() {
  const activeTemplateId = useCVStore((state) => state.document.templateId);
  const setTemplate = useCVStore((state) => state.setTemplate);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | TemplateCategory>("all");
  const [layoutFilter, setLayoutFilter] = useState<LayoutFilter>("all");
  const [atsOnly, setAtsOnly] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [previewTemplate, setPreviewTemplate] = useState<CVTemplateDefinition | null>(null);

  const demoDocuments = useMemo(() => {
    const map = {} as Record<TemplateId, ReturnType<typeof createDemoCVDocument>>;
    for (const tpl of TEMPLATE_LIST) {
      map[tpl.id] = createDemoCVDocument(tpl.id);
    }
    return map;
  }, []);

  const filteredTemplates = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return TEMPLATE_LIST.filter((tpl) => {
      if (categoryFilter !== "all" && tpl.category !== categoryFilter) return false;
      if (layoutFilter !== "all" && tpl.layout !== layoutFilter) return false;
      if (atsOnly && !tpl.supportedFeatures.atsConscious) return false;

      if (query.length > 0) {
        const haystack = [
          tpl.name,
          tpl.description,
          tpl.recommendedFor,
          TEMPLATE_CATEGORY_LABELS[tpl.category],
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }, [searchQuery, categoryFilter, layoutFilter, atsOnly]);

  useEffect(() => {
    if (!previewTemplate) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPreviewTemplate(null);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [previewTemplate]);

  function resetFilters() {
    setSearchQuery("");
    setCategoryFilter("all");
    setLayoutFilter("all");
    setAtsOnly(false);
  }

  return (
    <div className="space-y-8">
      {/* Honest ATS Parsing Disclaimer */}
      <div className="flex items-start gap-3 rounded-lg border border-border bg-surface p-4 text-xs leading-relaxed text-text-secondary">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-foreground">ATS parsing transparency:</strong>{" "}
          Templates marked <strong>ATS-conscious</strong> follow linear single-column reading order
          with selectable text and standard section headers. Automated resume parsing differs across
          employers and ATS vendors, so no template can guarantee automated screening results.
        </p>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search templates by name or role..."
              aria-label="Search templates"
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Layout Filter */}
            <div
              className="inline-flex rounded-md border border-border bg-background p-0.5"
              role="group"
              aria-label="Filter by column layout"
            >
              {(
                [
                  { id: "all", label: "All Layouts" },
                  { id: "single-column", label: "Single-Column" },
                  { id: "two-column", label: "Two-Column" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={layoutFilter === opt.id}
                  onClick={() => setLayoutFilter(opt.id)}
                  className={cn(
                    "rounded px-2.5 py-1 text-xs font-medium transition-colors",
                    layoutFilter === opt.id
                      ? "bg-surface text-foreground shadow-2xs"
                      : "text-text-secondary hover:text-foreground"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* ATS-conscious toggle */}
            <button
              type="button"
              aria-pressed={atsOnly}
              onClick={() => setAtsOnly((prev) => !prev)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors",
                atsOnly
                  ? "border-success/50 bg-success/10 text-success"
                  : "border-border bg-background text-text-secondary hover:text-foreground"
              )}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ATS-conscious</span>
            </button>

            {/* Grid / List View Switcher */}
            <div
              className="inline-flex rounded-md border border-border bg-background p-0.5"
              role="group"
              aria-label="Gallery view mode"
            >
              <button
                type="button"
                aria-pressed={viewMode === "grid"}
                aria-label="Grid view"
                onClick={() => setViewMode("grid")}
                className={cn(
                  "rounded p-1.5 transition-colors",
                  viewMode === "grid"
                    ? "bg-surface text-foreground shadow-2xs"
                    : "text-text-secondary hover:text-foreground"
                )}
              >
                <Grid2x2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "list"}
                aria-label="List view"
                onClick={() => setViewMode("list")}
                className={cn(
                  "rounded p-1.5 transition-colors",
                  viewMode === "list"
                    ? "bg-surface text-foreground shadow-2xs"
                    : "text-text-secondary hover:text-foreground"
                )}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
          {CATEGORY_FILTER_OPTIONS.map((cat) => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={categoryFilter === cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                categoryFilter === cat.id
                  ? "border-primary bg-accent-soft text-accent-soft-foreground"
                  : "border-border bg-background text-text-secondary hover:bg-surface-muted hover:text-foreground"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-text-secondary">
        <p>
          Showing <strong className="text-foreground">{filteredTemplates.length}</strong> of{" "}
          {TEMPLATE_LIST.length} templates
        </p>
        {searchQuery || categoryFilter !== "all" || layoutFilter !== "all" || atsOnly ? (
          <button
            type="button"
            onClick={resetFilters}
            className="font-medium text-primary hover:underline"
          >
            Reset filters
          </button>
        ) : null}
      </div>

      {/* Empty State */}
      {filteredTemplates.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-12 text-center">
          <p className="text-base font-semibold text-foreground">No templates match your filters</p>
          <p className="mt-1.5 text-sm text-text-secondary">
            Try clearing your search term or switching layout and category filters.
          </p>
          <Button type="button" variant="secondary" size="sm" className="mt-4" onClick={resetFilters}>
            Clear all filters
          </Button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map((template) => {
            const isSelected = activeTemplateId === template.id;
            const headingLabel = FONT_MAP[template.defaultCustomization.typography.headingFont].label;
            const bodyLabel = FONT_MAP[template.defaultCustomization.typography.bodyFont].label;

            return (
              <article
                key={template.id}
                className={cn(
                  "group flex flex-col overflow-hidden rounded-xl border bg-surface transition-colors",
                  isSelected
                    ? "border-primary ring-1 ring-primary/30"
                    : "border-border hover:border-border-strong"
                )}
              >
                <div className="relative border-b border-border bg-surface-muted/70 p-5">
                  {isSelected ? (
                    <span className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground shadow-xs">
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>Selected</span>
                    </span>
                  ) : null}
                  <div className="mx-auto max-w-[260px] transition-transform duration-200 group-hover:-translate-y-0.5">
                    <ScaledTemplateSheet document={demoDocuments[template.id]} />
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-lg font-semibold tracking-tight text-foreground">
                        {template.name}
                      </h2>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="neutral">
                          {TEMPLATE_CATEGORY_LABELS[template.category]}
                        </Badge>
                        {template.supportedFeatures.atsConscious ? (
                          <Badge variant="success">ATS-conscious</Badge>
                        ) : (
                          <Badge variant="neutral">Two-column</Badge>
                        )}
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-text-secondary">
                      {template.description}
                    </p>

                    <div className="space-y-1 text-xs text-text-secondary">
                      <p>
                        <strong className="font-medium text-foreground">Recommended:</strong>{" "}
                        {template.recommendedFor}
                      </p>
                      <p>
                        <strong className="font-medium text-foreground">Typography:</strong>{" "}
                        {headingLabel === bodyLabel
                          ? headingLabel
                          : `${headingLabel} + ${bodyLabel}`}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-border pt-4">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="flex-1"
                      onClick={() => setPreviewTemplate(template)}
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Preview</span>
                    </Button>
                    <Link
                      href={`/builder?template=${template.id}`}
                      onClick={() => setTemplate(template.id, true)}
                      className={cn(buttonVariants({ variant: "primary", size: "sm" }), "flex-1")}
                    >
                      <span>Use template</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTemplates.map((template) => {
            const isSelected = activeTemplateId === template.id;
            const headingLabel = FONT_MAP[template.defaultCustomization.typography.headingFont].label;
            const bodyLabel = FONT_MAP[template.defaultCustomization.typography.bodyFont].label;

            return (
              <article
                key={template.id}
                className={cn(
                  "flex flex-col gap-5 rounded-xl border bg-surface p-5 sm:flex-row sm:items-center",
                  isSelected ? "border-primary ring-1 ring-primary/30" : "border-border"
                )}
              >
                <div className="w-full shrink-0 sm:w-40">
                  <ScaledTemplateSheet document={demoDocuments[template.id]} />
                </div>

                <div className="flex flex-1 flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-foreground">{template.name}</h2>
                      <Badge variant="neutral">
                        {TEMPLATE_CATEGORY_LABELS[template.category]}
                      </Badge>
                      <Badge variant="neutral">
                        {template.layout === "single-column" ? "Single-column" : "Two-column"}
                      </Badge>
                      {template.supportedFeatures.atsConscious ? (
                        <Badge variant="success">ATS-conscious</Badge>
                      ) : null}
                      {isSelected ? <Badge variant="default">Selected</Badge> : null}
                    </div>

                    <p className="text-sm leading-relaxed text-text-secondary">
                      {template.description}
                    </p>
                    <p className="text-xs text-text-secondary">
                      <strong className="font-medium text-foreground">Recommended for:</strong>{" "}
                      {template.recommendedFor} ·{" "}
                      <strong className="font-medium text-foreground">Fonts:</strong>{" "}
                      {headingLabel === bodyLabel
                        ? headingLabel
                        : `${headingLabel} + ${bodyLabel}`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setPreviewTemplate(template)}
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Preview full sheet</span>
                    </Button>
                    <Link
                      href={`/builder?template=${template.id}`}
                      onClick={() => setTemplate(template.id, true)}
                      className={buttonVariants({ variant: "primary", size: "sm" })}
                    >
                      <span>Use {template.name}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Accessible Full-Sheet Template Preview Modal */}
      {previewTemplate ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-preview-modal-title"
          onClick={() => setPreviewTemplate(null)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="gallery-preview-modal-title"
                    className="text-lg font-semibold text-foreground"
                  >
                    {previewTemplate.name} Template
                  </h2>
                  <Badge variant="neutral">
                    {previewTemplate.layout === "single-column" ? "Single-column" : "Two-column"}
                  </Badge>
                  {previewTemplate.supportedFeatures.atsConscious ? (
                    <Badge variant="success">ATS-conscious</Badge>
                  ) : (
                    <Badge variant="neutral">Editorial Sidebar</Badge>
                  )}
                </div>
                <p className="mt-1 text-xs text-text-secondary">
                  {previewTemplate.recommendedFor}
                </p>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setPreviewTemplate(null)}
                aria-label="Close template preview modal"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <div className="overflow-y-auto bg-surface-muted/70 p-4 sm:p-8">
              <div className="mx-auto max-w-[640px]">
                <ScaledTemplateSheet document={demoDocuments[previewTemplate.id]} />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface px-5 py-3.5">
              <p className="text-xs text-text-secondary">
                Rendered with fictional demonstration data. Switching templates preserves all of
                your CV entries.
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setPreviewTemplate(null)}
                >
                  Close
                </Button>
                <Link
                  href={`/builder?template=${previewTemplate.id}`}
                  onClick={() => setTemplate(previewTemplate.id, true)}
                  className={buttonVariants({ variant: "primary", size: "sm" })}
                >
                  <span>Use {previewTemplate.name}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}