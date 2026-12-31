import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { brandConfig } from "@/config/brand";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${brandConfig.name} processes your CV locally in your browser without accounts, databases, or server uploads.`,
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <Badge variant="success">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Privacy by Design</span>
      </Badge>

      <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-3 text-base leading-relaxed text-text-secondary">
        {brandConfig.name} is built so you can create, customize, and download a professional CV
        without creating an account or uploading personal information to a server. This policy
        describes the exact technical behavior of the application.
      </p>

      <Separator className="my-8" />

      <div className="space-y-8 text-sm leading-relaxed text-text-secondary">
        <section className="space-y-2.5">
          <h2 className="text-lg font-semibold text-foreground">
            1. CV Content Processed Strictly in Your Browser
          </h2>
          <p>
            Every field you type into the CV builder—including your name, contact details, work
            history, education, skills, projects, and optional profile photo—remains exclusively in
            your browser&apos;s active memory (RAM).
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>No account, registration, or login is required.</li>
            <li>No backend database or cloud file storage receives your CV information.</li>
            <li>
              PDF, Word (DOCX), and JSON backup files are generated directly inside your browser.
            </li>
            <li>
              CV information is not automatically saved to <code>localStorage</code>,{" "}
              <code>IndexedDB</code>, or cookies. Refreshing or closing the tab discards unsaved
              edits unless you manually download a JSON backup.
            </li>
            <li>
              No third-party analytics, session-replay scripts, advertising trackers, or external AI
              APIs are included in the application.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-semibold text-foreground">
            2. Non-Personal Interface Preferences
          </h2>
          <p>
            To prevent screen flicker between page loads, your visual interface theme choice
            (Light, Dark, or System) may be stored locally in your browser under the key{" "}
            <code>{brandConfig.themeStorageKey}</code>. This setting contains no personal
            information and does not alter the color theme of your exported CV documents.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-semibold text-foreground">
            3. Standard Hosting &amp; Network Requests
          </h2>
          <p>
            When you visit {brandConfig.name}, your browser makes standard HTTPS requests to the
            hosting provider (such as Vercel) to download the application&apos;s HTML, CSS,
            JavaScript, and self-hosted font files. Like any static website, the hosting
            infrastructure may process standard technical metadata such as IP address, browser user
            agent, and requested URL paths in server access logs for security and reliability.
            Personal CV content you enter into the editor is never sent in these requests or placed
            in URL parameters.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-semibold text-foreground">
            4. Optional External Links
          </h2>
          <p>
            Pages such as the navigation bar and footer include optional links to external websites
            (for example, the open-source GitHub repository). If you choose to click those links,
            the destination site&apos;s own privacy policy applies.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg font-semibold text-foreground">
            5. Files You Download
          </h2>
          <p>
            Exported PDF, DOCX, and JSON backup files are saved directly to your device through
            your browser&apos;s download manager. You are solely responsible for securing, storing,
            or deleting those files on your device or wherever you choose to share them.
          </p>
        </section>
      </div>

      <Separator className="my-8" />

      <p className="text-xs text-text-secondary">
        Review our{" "}
        <Link href="/terms" className="font-medium text-primary hover:underline">
          Terms &amp; Open-Source Credits
        </Link>{" "}
        or inspect the source code directly on{" "}
        <a
          href={brandConfig.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-primary hover:underline"
        >
          GitHub
        </a>
        .
      </p>
    </article>
  );
}