import type { Metadata } from "next";
import { TemplateGalleryClient } from "@/components/templates/template-gallery-client";
import { Badge } from "@/components/ui/badge";
import { brandConfig } from "@/config/brand";

export const metadata: Metadata = {
  title: "CV & Resume Templates",
  description: `Browse 10 professionally structured, privacy-first CV and resume templates in ${brandConfig.name}.`,
  alternates: {
    canonical: "/templates",
  },
};

export default function TemplatesPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="max-w-2xl space-y-3">
        <Badge variant="default">10 Professional Templates · Free &amp; Watermark-Free</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          CV &amp; Resume Template Gallery
        </h1>
        <p className="text-base leading-relaxed text-text-secondary">
          Explore single-column, ATS-conscious, academic, technical, and two-column sidebar
          templates. Switch templates anytime in the builder without losing any of your information.
        </p>
      </div>

      <div className="mt-8">
        <TemplateGalleryClient />
      </div>
    </section>
  );
}