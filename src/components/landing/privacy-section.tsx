import { AlertCircle, ArrowRight, Check, Download, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { brandConfig } from "@/config/brand";

const PRIVACY_GUARANTEES = [
  "No account, registration, or login is ever required.",
  "Your CV information is never uploaded to a backend server or database.",
  "All editing, live preview pagination, PDF rendering, and Word generation run locally inside your browser.",
  "Your CV data is not automatically persisted to localStorage, IndexedDB, or cookies.",
  "You can export a portable .json backup file anytime and re-import it later to keep editing.",
  "Closing or refreshing the tab without downloading a backup discards unsaved CV information.",
] as const;

export function PrivacySection() {
  return (
    <section id="privacy" className="border-b border-border bg-background py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {/* Left Narrative */}
          <div className="space-y-5 lg:col-span-7">
            <Badge variant="success">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Verified Local-First Architecture</span>
            </Badge>

            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Your career history belongs on your device, not on our servers
            </h2>

            <p className="text-base leading-relaxed text-text-secondary">
              Resumes contain sensitive personal data—contact details, employment history, and
              education records. {brandConfig.name} is engineered so that personal CV content never
              leaves your browser tab.
            </p>

            <ul className="space-y-3 pt-1">
              {PRIVACY_GUARANTEES.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-foreground">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="leading-relaxed text-text-secondary">{point}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <Link href="/privacy" className={buttonVariants({ variant: "secondary", size: "md" })}>
                <span>Read full Privacy Policy</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right Technical Data-Flow Card */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-border bg-surface p-6 shadow-2xs">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  Data Flow Verification
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-success">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  <span>0 Server Uploads</span>
                </span>
              </div>

              <ol className="mt-5 space-y-3 text-xs">
                <li className="rounded-lg border border-border bg-background p-3">
                  <p className="font-semibold text-foreground">1. Browser RAM State</p>
                  <p className="mt-1 text-text-secondary">
                    Typed entries and optional cropped photos live exclusively in active browser
                    memory during your session.
                  </p>
                </li>
                <li className="rounded-lg border border-border bg-background p-3">
                  <p className="font-semibold text-foreground">2. Local Document Engine</p>
                  <p className="mt-1 text-text-secondary">
                    Searchable PDF and native Word DOCX blobs are compiled directly on your device
                    with CSP blocking third-party data connections.
                  </p>
                </li>
                <li className="rounded-lg border border-border bg-background p-3">
                  <p className="flex items-center gap-1.5 font-semibold text-foreground">
                    <Download className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>3. User-Controlled Backup (.json)</span>
                  </p>
                  <p className="mt-1 text-text-secondary">
                    Download a validated JSON backup file whenever you want to pause and continue
                    editing in a future session.
                  </p>
                </li>
              </ol>

              <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-warning/30 bg-warning/10 p-3.5 text-xs leading-relaxed text-foreground">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                <p>
                  <strong>Important:</strong> Because nothing is automatically saved, refreshing or
                  closing your tab without exporting a JSON backup will discard unsaved work.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}