import { FileText } from "lucide-react";
import { brandConfig } from "@/config/brand";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-2xs"
        aria-hidden="true"
      >
        <FileText className="h-4 w-4" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-sm font-semibold tracking-tight text-foreground">
          {brandConfig.name}
        </span>
        <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-text-secondary">
          Privacy-First CV
        </span>
      </span>
    </span>
  );
}