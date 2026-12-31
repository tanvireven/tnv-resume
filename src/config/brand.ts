export interface NavLinkItem {
  label: string;
  href: string;
  external?: boolean;
}

function normalizeSiteUrl(rawUrl: string | undefined): string {
  const fallback = "http://localhost:3000";
  if (!rawUrl || rawUrl.trim().length === 0) return fallback;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.origin;
  } catch {
    return fallback;
  }
}

export const brandConfig = {
  name: "TNV Resume",
  shortName: "TNV-Resume",
  tagline: "Build a CV that gets noticed.",
  description:
    "Create a professional, beautifully designed CV and resume online with customizable templates, live preview, searchable PDF and editable Word DOCX downloads. No account required.",
  siteUrl: normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  githubUrl:
    process.env.NEXT_PUBLIC_GITHUB_URL?.trim() ||
    "https://github.com/tanvireven/tnv-resume",
  license: "MIT",
  themeStorageKey: "tnv-resume-ui-theme",
  navLinks: [
    { label: "Templates", href: "/templates" },
    { label: "Features", href: "/#features" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "Privacy", href: "/#privacy" },
  ] satisfies NavLinkItem[],
} as const;