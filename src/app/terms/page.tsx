import type { Metadata } from "next";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { brandConfig } from "@/config/brand";

export const metadata: Metadata = {
  title: "Terms & Open-Source Credits",
  description: `Usage terms, honest document-export disclaimers, and open-source licenses for ${brandConfig.name}.`,
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Terms of Use &amp; Open-Source Credits
      </h1>
      <p className="mt-3 text-base leading-relaxed text-text-secondary">
        {brandConfig.name} is free, open-source software provided under the {brandConfig.license}{" "}
        License. By using this application, you agree to the practical terms below.
      </p>

      <Separator className="my-8" />

      <div className="space-y-8 text-sm leading-relaxed text-text-secondary">
        <section className="space-y-2.5">
          <h2 className="text-lg font-semibold text-foreground">1. Ownership of Your Content</h2>
          <p>
            You retain 100% ownership and responsibility for all text, links, and images you enter
            into {brandConfig.name} and all PDF, DOCX, and JSON documents you export.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-semibold text-foreground">
            2. No Automatic Cloud Storage or Recovery
          </h2>
          <p>
            Because {brandConfig.name} operates locally in browser memory without user accounts or
            databases, we cannot recover unsaved work if your browser tab is refreshed, closed, or
            crashes. Always export a JSON backup before closing your session if you plan to edit
            your CV later.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-semibold text-foreground">
            3. Hiring Outcomes &amp; ATS Parsing Notice
          </h2>
          <p>
            Templates labeled as ATS-conscious follow clean reading order and structured text
            conventions, but automated parsing varies widely across employers and applicant tracking
            systems. {brandConfig.name} makes no guarantee regarding ATS parsing accuracy,
            interview invitations, or hiring outcomes.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-semibold text-foreground">4. Warranty Disclaimer</h2>
          <p>
            This software is provided &ldquo;as is&rdquo;, without warranty of any kind, express or
            implied. Always inspect your downloaded PDF and Word documents carefully before
            submitting job or academic applications.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-semibold text-foreground">5. Open-Source Credits</h2>
          <p>
            {brandConfig.name} is built using open-source software and open-licensed typefaces,
            including Next.js, React, Tailwind CSS, Radix UI, Lucide Icons, Zustand, Zod, dnd-kit,
            @react-pdf/renderer, docx, Sonner, and SIL Open Font License fonts (Inter, Source Sans
            3, Lora, Libre Baskerville, Plus Jakarta Sans, and JetBrains Mono).
          </p>
        </section>
      </div>

      <Separator className="my-8" />

      <p className="text-xs text-text-secondary">
        Questions about data handling? Read our{" "}
        <Link href="/privacy" className="font-medium text-primary hover:underline">
          Privacy Policy
        </Link>
        .
      </p>
    </article>
  );
}