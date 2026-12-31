import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { brandConfig } from "@/config/brand";

export function CtaSection() {
  return (
    <section className="bg-surface py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-border bg-background px-6 py-10 text-center sm:px-12 sm:py-14">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Ready to build your CV with {brandConfig.name}?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-text-secondary sm:text-base">
            Start from a clean canvas or explore all templates—free forever, with zero sign-up and
            complete ownership of your downloaded files.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link href="/builder" className={buttonVariants({ variant: "primary", size: "lg" })}>
              <span>Create my CV</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/templates"
              className={buttonVariants({ variant: "secondary", size: "lg" })}
            >
              <span>Browse templates</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}