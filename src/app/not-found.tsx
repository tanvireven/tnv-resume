import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">404</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-text-secondary">
        The page you requested does not exist or may have moved. You can return to the homepage or
        jump straight into the CV builder.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className={buttonVariants({ variant: "primary", size: "md" })}>
          Go to homepage
        </Link>
        <Link href="/builder" className={buttonVariants({ variant: "secondary", size: "md" })}>
          Open CV builder
        </Link>
      </div>
    </section>
  );
}