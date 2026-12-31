import {
  Code2,
  Eye,
  FileDown,
  FileText,
  GripVertical,
  LayoutTemplate,
  Palette,
  ShieldCheck,
  Smartphone,
  UserX,
} from "lucide-react";
import { LANDING_FEATURES, type LandingFeatureItem } from "@/components/landing/showcase-data";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function FeatureIcon({ iconKey }: { iconKey: LandingFeatureItem["iconKey"] }) {
  const iconClass = "h-4 w-4 text-primary";
  switch (iconKey) {
    case "eye":
      return <Eye className={iconClass} aria-hidden="true" />;
    case "layout":
      return <LayoutTemplate className={iconClass} aria-hidden="true" />;
    case "palette":
      return <Palette className={iconClass} aria-hidden="true" />;
    case "grip":
      return <GripVertical className={iconClass} aria-hidden="true" />;
    case "pdf":
      return <FileDown className={iconClass} aria-hidden="true" />;
    case "docx":
      return <FileText className={iconClass} aria-hidden="true" />;
    case "no-account":
      return <UserX className={iconClass} aria-hidden="true" />;
    case "shield":
      return <ShieldCheck className={iconClass} aria-hidden="true" />;
    case "responsive":
      return <Smartphone className={iconClass} aria-hidden="true" />;
    case "opensource":
      return <Code2 className={iconClass} aria-hidden="true" />;
  }
}

export function FeaturesSection() {
  return (
    <section id="features" className="border-b border-border bg-background py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Built for Reliability
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Everything you need to craft a clear, export-ready CV
          </h2>
          <p className="text-base leading-relaxed text-text-secondary">
            Designed with the polish of a modern SaaS workspace while remaining completely free,
            deterministic, and independent of external AI APIs or backend storage.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {LANDING_FEATURES.map((feature) => (
            <Card key={feature.id} className="h-full transition-colors hover:border-border-strong">
              <CardHeader className="p-5">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-md border border-border bg-accent-soft/70">
                  <FeatureIcon iconKey={feature.iconKey} />
                </div>
                <CardTitle className="text-sm font-semibold">{feature.title}</CardTitle>
                <CardDescription className="text-xs leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}