import { HOW_IT_WORKS_STEPS } from "@/components/landing/showcase-data";

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="border-b border-border bg-surface py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            How It Works
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            From blank page to finished document in four steps
          </h2>
          <p className="text-base leading-relaxed text-text-secondary">
            No onboarding questionnaires, no account creation, and no hidden export fees at the
            finish line.
          </p>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <li
              key={item.step}
              className="relative flex flex-col rounded-xl border border-border bg-background p-6"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-accent-soft font-mono text-xs font-semibold text-accent-soft-foreground">
                {item.step}
              </span>
              <h3 className="mt-4 text-base font-semibold tracking-tight text-foreground">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}