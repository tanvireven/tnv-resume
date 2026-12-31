"use client";

import { ArrowRight, CheckCircle2, Eye, Info, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MiniCVPreview } from "@/components/landing/mini-cv-preview";
import {
  SHOWCASE_TEMPLATES,
  type ShowcaseTemplateItem,
} from "@/components/landing/showcase-data";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function TemplateShowcase() {
  const [previewItem, setPreviewItem] = useState<ShowcaseTemplateItem | null>(null);

  useEffect(() => {
    if (!previewItem) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPreviewItem(null);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [previewItem]);

  return (
    <section id="templates" className="border-b border-border bg-surface py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Template Showcase
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Structurally distinct templates for real careers
            </h2>
            <p className="text-base leading-relaxed text-text-secondary">
              Each template uses its own typography pairing, hierarchy, and spacing system—not just
              a color swap. Preview any layout with fictional demo data or jump straight into the
              builder.
            </p>
          </div>

          <Link href="/templates" className={buttonVariants({ variant: "secondary", size: "md" })}>
            <span>View all 10 templates</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Honest ATS Parsing Clarification */}
        <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-border bg-background px-4 py-3 text-xs leading-relaxed text-text-secondary">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <p>
            <strong className="font-medium text-foreground">ATS-conscious note:</strong> Templates
            labeled ATS-conscious prioritize single-column reading order, selectable text, and
            standard headings. Automated parsing varies across employers and ATS software, so no
            template can guarantee a specific screening outcome.
          </p>
        </div>

        {/* 6 Featured Templates Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SHOWCASE_TEMPLATES.map((template) => (
            <article
              key={template.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-border bg-background transition-colors hover:border-border-strong"
            >
              {/* Thumbnail Viewport */}
              <div className="relative border-b border-border bg-surface-muted/60 p-5">
                <MiniCVPreview
                  templateId={template.id}
                  accentColor={template.defaultAccent}
                  size="card"
                  className="mx-auto max-w-[235px] transition-transform duration-200 group-hover:-translate-y-0.5"
                />
              </div>

              {/* Metadata & Actions */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold tracking-tight text-foreground">
                      {template.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="neutral">{template.category}</Badge>
                      {template.atsConscious ? (
                        <Badge variant="success">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          <span>ATS-conscious</span>
                        </Badge>
                      ) : null}
                    </div>
                  </div>

                  <p className="text-xs font-medium text-foreground/90">
                    Best for: <span className="font-normal text-text-secondary">{template.recommendedFor}</span>
                  </p>

                  <p className="text-xs leading-relaxed text-text-secondary">
                    {template.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-border pt-4">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setPreviewItem(template)}
                    className="flex-1"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Preview</span>
                  </Button>
                  <Link
                    href={`/builder?template=${template.id}`}
                    className={cn(buttonVariants({ variant: "primary", size: "sm" }), "flex-1")}
                  >
                    <span>Use template</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Accessible Template Preview Modal */}
      {previewItem ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="template-preview-title"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 id="template-preview-title" className="text-lg font-semibold text-foreground">
                    {previewItem.name} Template
                  </h3>
                  <Badge variant="neutral">{previewItem.layoutLabel}</Badge>
                  {previewItem.atsConscious ? (
                    <Badge variant="success">ATS-conscious</Badge>
                  ) : (
                    <Badge variant="neutral">Visual Sidebar</Badge>
                  )}
                </div>
                <p className="mt-1 text-xs text-text-secondary">
                  {previewItem.recommendedFor} · Typography: {previewItem.fontSummary}
                </p>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setPreviewItem(null)}
                aria-label="Close template preview"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <div className="overflow-y-auto bg-surface-muted/60 p-5 sm:p-8">
              <MiniCVPreview
                templateId={previewItem.id}
                accentColor={previewItem.defaultAccent}
                size="modal"
                className="mx-auto max-w-[540px] shadow-md"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface px-5 py-3.5">
              <p className="text-xs text-text-secondary">
                Preview uses fictional demonstration data. You can switch templates anytime without
                losing your content.
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setPreviewItem(null)}
                >
                  Close
                </Button>
                <Link
                  href={`/builder?template=${previewItem.id}`}
                  className={buttonVariants({ variant: "primary", size: "sm" })}
                >
                  <span>Use {previewItem.name}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}