import { ArrowUp, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";
import { GitHubIcon } from "@/components/ui/brand-icons";
import { brandConfig } from "@/config/brand";

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <BrandLogo />
            <p className="max-w-sm text-sm leading-relaxed text-text-secondary">
              {brandConfig.tagline} Free, open-source CV and resume builder engineered to keep
              your personal information inside your browser.
            </p>
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>No account · No database · Client-side document export</span>
            </p>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Product
            </h2>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li>
                <Link href="/builder" className="transition-colors hover:text-foreground">
                  CV Builder
                </Link>
              </li>
              <li>
                <Link href="/templates" className="transition-colors hover:text-foreground">
                  Templates
                </Link>
              </li>
              <li>
                <Link href="/#features" className="transition-colors hover:text-foreground">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="transition-colors hover:text-foreground">
                  How it works
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 md:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Trust &amp; Open Source
            </h2>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li>
                <Link href="/privacy" className="transition-colors hover:text-foreground">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition-colors hover:text-foreground">
                  Terms &amp; Open-Source Credits
                </Link>
              </li>
              <li>
                <a
                  href={brandConfig.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
                >
                  <GitHubIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>GitHub Repository</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 text-xs text-text-secondary sm:flex-row sm:items-center">
          <p>
            © {currentYear} {brandConfig.name}. Built with Next.js &amp; open-source tooling (
            {brandConfig.license} License).
          </p>
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 font-medium text-text-secondary transition-colors hover:text-foreground"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to top</span>
          </a>
        </div>
      </div>
    </footer>
  );
}