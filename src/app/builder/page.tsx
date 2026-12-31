import type { Metadata } from "next";
import { Suspense } from "react";
import { BuilderWorkspace } from "@/components/builder/builder-workspace";
import { brandConfig } from "@/config/brand";

export const metadata: Metadata = {
  title: "CV Builder",
  description: `Build, customize, and export your CV privately inside your browser with ${brandConfig.name}.`,
  alternates: {
    canonical: "/builder",
  },
};

function BuilderLoadingFallback() {
  return (
    <div className="flex h-screen items-center justify-center bg-background text-sm text-text-secondary">
      Loading {brandConfig.name} workspace...
    </div>
  );
}

export default function BuilderPage() {
  return (
    <Suspense fallback={<BuilderLoadingFallback />}>
      <BuilderWorkspace />
    </Suspense>
  );
}