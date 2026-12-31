"use client";

import { ArrowRight, Check, FileDown, Lock, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { MiniCVPreview } from "@/components/landing/mini-cv-preview";
import {
  HERO_ACCENT_PRESETS,
  type ShowcaseTemplateId,
} from "@/components/landing/showcase-data";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { brandConfig } from "@/config/brand";
import { cn } from "@/lib/utils";

const HERO_TEMPLATES: readonly { id: ShowcaseTemplateId; label: string }[] = [
  { id: "modern", label: "Modern" },
  { id: "classic", label: "Classic" },
  { id: "creative", label: "Creative" },
] as const;

const MOCK_EDITOR_SECTIONS = [
  "Personal Info",
  "Professional Summary",
  "Work Experience",
  "Education",
  "Skills & Tools",
  "Projects",
] as const;

export function HeroSection() {
  const [selectedTemplate, setSelectedTemplate] = useState<ShowcaseTemplateId>("modern");
  const [selectedAccent, setSelectedAccent] = useState<string>(HERO_ACCENT_PRESETS[0]?.hex ?? "#4F46E5");

  return (
    <section className="relative border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Copy */}
          <div className="space-y-6 lg:col-span-6">
            <Badge variant="default" className="px-3 py-1">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Privacy-First · No Account · Free &amp; Open Source</span>
            </Badge>

            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
              {brandConfig.tagline}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
              Create a professional, beautifully designed resume in minutes. No account, no
              subscription, and your personal information stays with you inside your browser.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={`/builder?template=${selectedTemplate}`}
                className={buttonVariants({ variant: "primary", size: "lg" })}
              >
                <span>Create my CV</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/templates"
                className={buttonVariants({ variant: "secondary", size: "lg" })}
              >
                <span>Explore templates</span>
              </Link>
            </div>

            {/* Verified Core Guarantees */}
            <ul className="grid grid-cols-1 gap-2.5 pt-3 text-sm text-text-secondary sm:grid-cols-2">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                <span>Searchable PDF &amp; editable Word DOCX</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                <span>Zero watermarks or sign-up walls</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                <span>10 distinct A4 &amp; US Letter templates</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                <span>Processed locally in browser memory</span>
              </li>
            </ul>
          </div>

          {/* Right Interactive Product Preview */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
              {/* Mock Browser / Editor Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-muted/70 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-border-strong" aria-hidden="true" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border-strong" aria-hidden="true" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border-strong" aria-hidden="true" />
                  <span className="ml-1.5 text-xs font-medium text-text-secondary">
                    {brandConfig.shortName} Studio · Live Preview
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] font-medium text-success">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  <span>Local Memory Only</span>
                </div>
              </div>

              {/* Interactive Controls Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-4 py-2.5">
                <div className="flex items-center gap-1" role="group" aria-label="Preview template">
                  {HERO_TEMPLATES.map((tpl) => {
                    const active = selectedTemplate === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setSelectedTemplate(tpl.id)}
                        aria-pressed={active}
                        className={cn(
                          "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                          active
                            ? "bg-accent-soft text-accent-soft-foreground"
                            : "text-text-secondary hover:bg-surface-muted hover:text-foreground"
                        )}
                      >
                        {tpl.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5" role="group" aria-label="Preview accent color">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-text-secondary" aria-hidden="true" />
                  {HERO_ACCENT_PRESETS.map((preset) => {
                    const active = selectedAccent === preset.hex;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setSelectedAccent(preset.hex)}
                        aria-label={`Use ${preset.name} accent color`}
                        aria-pressed={active}
                        className={cn(
                          "h-5 w-5 rounded-full border-2 transition-transform",
                          active
                            ? "scale-110 border-foreground"
                            : "border-transparent hover:scale-105"
                        )}
                        style={{ backgroundColor: preset.hex }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Workspace Body: Mini Editor Rail + Live Paper Sheet */}
              <div className="grid grid-cols-1 bg-surface-muted/40 sm:grid-cols-12">
                {/* Compact Editor Representation */}
                <div className="hidden flex-col justify-between border-r border-border bg-surface p-4 sm:col-span-5 sm:flex">
                  <div className="space-y-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                      Editor Sections
                    </p>
                    <ul className="space-y-1.5">
                      {MOCK_EDITOR_SECTIONS.map((section, idx) => (
                        <li
                          key={section}
                          className={cn(
                            "flex items-center justify-between rounded-md border px-2.5 py-1.5 text-xs",
                            idx === 2
                              ? "border-primary/40 bg-accent-soft/60 font-medium text-foreground"
                              : "border-border bg-background/60 text-text-secondary"
                          )}
                        >
                          <span>{section}</span>
                          <span className="text-[10px] text-text-secondary">
                            {idx === 2 ? "Editing" : "Ready"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-border pt-3">
                    <div className="flex items-center justify-between text-[11px] text-text-secondary">
                      <span>Format: A4</span>
                      <span>1 Page</span>
                    </div>
                    <Link
                      href={`/builder?template=${selectedTemplate}`}
                      className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "w-full")}
                    >
                      <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Open in Builder</span>
                    </Link>
                  </div>
                </div>

                {/* Live Paper Sheet */}
                <div className="p-4 sm:col-span-7 sm:p-5">
                  <MiniCVPreview
                    templateId={selectedTemplate}
                    accentColor={selectedAccent}
                    size="hero"
                    className="mx-auto max-w-[330px] shadow-md"
                  />
                  <p className="mt-2.5 text-center text-[11px] text-text-secondary">
                    Fictional demonstration data · Paper theme stays print-ready in Dark Mode
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}