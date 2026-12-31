"use client";

import { RotateCcw } from "lucide-react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";

interface GlobalErrorProps {
  reset: () => void;
}

export default function ErrorPage({ reset }: GlobalErrorProps) {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-error">
        Application Error
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
        Something went wrong
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-text-secondary">
        An unexpected error interrupted this view. You can retry rendering or return to the
        homepage.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button type="button" variant="primary" onClick={reset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Try again</span>
        </Button>
        <Link href="/" className={buttonVariants({ variant: "secondary", size: "md" })}>
          Return home
        </Link>
      </div>
    </section>
  );
}