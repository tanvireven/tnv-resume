import { CORE_SECTION_METADATA } from "@/config/palettes";
import type {
  ActivityEntry,
  ActivitySectionKey,
  CustomSectionKey,
  CVDocument,
  MonthYearDate,
  NormalizedActivity,
  NormalizedCVViewModel,
  NormalizedLink,
  NormalizedSection,
  SectionKey,
} from "@/features/cv/types/cv";
import { formatDisplayUrl, sanitizeUrl } from "@/features/cv/utils/sanitize";

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function isCustomSectionKey(key: SectionKey): key is CustomSectionKey {
  return key.startsWith("custom:");
}

export function formatMonthYear(date: MonthYearDate): string {
  if (date.year === null) return "";
  if (date.month !== null && date.month >= 1 && date.month <= 12) {
    const monthLabel = SHORT_MONTHS[date.month - 1];
    return monthLabel ? `${monthLabel} ${date.year}` : String(date.year);
  }
  return String(date.year);
}

export function formatDateRange(
  start: MonthYearDate,
  end: MonthYearDate,
  isCurrent = false
): string {
  const startLabel = formatMonthYear(start);
  const endLabel = isCurrent ? "Present" : formatMonthYear(end);

  if (startLabel && endLabel) return `${startLabel} – ${endLabel}`;
  if (startLabel) return startLabel;
  if (endLabel) return endLabel;
  return "";
}

function cleanBullets(items: readonly string[]): string[] {
  return items.map((line) => line.trim()).filter((line) => line.length > 0);
}

function makeSafeLink(url: string): { href: string; displayText: string } | null {
  const href = sanitizeUrl(url);
  if (!href) return null;
  return { href, displayText: formatDisplayUrl(href) };
}

function normalizeActivities(entries: readonly ActivityEntry[]): NormalizedActivity[] {
  return entries
    .map((entry) => ({
      id: entry.id,
      title: entry.title.trim(),
      organization: entry.organization.trim(),
      location: entry.location.trim(),
      dateRange: formatDateRange(entry.startDate, entry.endDate, entry.isCurrent),
      description: entry.description.trim(),
      highlights: cleanBullets(entry.highlights),
    }))
    .filter(
      (entry) =>
        entry.title.length > 0 ||
        entry.organization.length > 0 ||
        entry.description.length > 0 ||
        entry.highlights.length > 0
    );
}

function buildNormalizedLinks(doc: CVDocument): NormalizedLink[] {
  const p = doc.personalInfo;
  const links: NormalizedLink[] = [];

  const standardSources: Array<{
    id: string;
    label: string;
    raw: string;
    kind: NormalizedLink["kind"];
  }> = [
    { id: "website", label: "Website", raw: p.website, kind: "website" },
    { id: "linkedin", label: "LinkedIn", raw: p.linkedin, kind: "linkedin" },
    { id: "github", label: "GitHub", raw: p.github, kind: "github" },
    { id: "portfolio", label: "Portfolio", raw: p.portfolio, kind: "portfolio" },
  ];

  for (const item of standardSources) {
    const safe = makeSafeLink(item.raw);
    if (safe) {
      links.push({
        id: item.id,
        label: item.label,
        href: safe.href,
        displayText: safe.displayText,
        kind: item.kind,
      });
    }
  }

  for (const custom of p.customLinks) {
    const safe = makeSafeLink(custom.url);
    if (safe) {
      links.push({
        id: custom.id,
        label: custom.label.trim() || safe.displayText,
        href: safe.href,
        displayText: custom.label.trim() || safe.displayText,
        kind: "custom",
      });
    }
  }

  return links;
}

function buildSection(doc: CVDocument, key: SectionKey): NormalizedSection | null {
  if (isCustomSectionKey(key)) {
    const customId = key.slice("custom:".length);
    const section = doc.customSections.find((item) => item.id === customId);
    if (!section) return null;

    const cleanedItems = section.items
      .map((item) => ({
        ...item,
        title: item.title.trim(),
        subtitle: item.subtitle.trim(),
        dateRange: item.dateRange.trim(),
        description: item.description.trim(),
        highlights: cleanBullets(item.highlights),
      }))
      .filter(
        (item) =>
          item.title.length > 0 ||
          item.subtitle.length > 0 ||
          item.description.length > 0 ||
          item.highlights.length > 0
      );

    if (cleanedItems.length === 0) return null;
    return {
      key: `custom:${section.id}`,
      title: section.title.trim() || "Additional Information",
      kind: "custom",
      items: cleanedItems,
    };
  }

  const title = CORE_SECTION_METADATA[key].label;

  switch (key) {
    case "summary": {
      const content = doc.summary.trim();
      if (!content) return null;
      return { key: "summary", title, kind: "summary", content };
    }

    case "experience": {
      const items = doc.experience
        .map((exp) => ({
          id: exp.id,
          jobTitle: exp.jobTitle.trim(),
          company: exp.company.trim(),
          employmentType: exp.employmentType.trim(),
          location: exp.location.trim(),
          dateRange: formatDateRange(exp.startDate, exp.endDate, exp.isCurrent),
          description: exp.description.trim(),
          highlights: cleanBullets(exp.highlights),
        }))
        .filter(
          (exp) =>
            exp.jobTitle.length > 0 ||
            exp.company.length > 0 ||
            exp.description.length > 0 ||
            exp.highlights.length > 0
        );

      if (items.length === 0) return null;
      return { key: "experience", title, kind: "experience", items };
    }

    case "education": {
      const items = doc.education
        .map((edu) => {
          const degree = edu.degree.trim();
          const fieldOfStudy = edu.fieldOfStudy.trim();
          const degreeLine = [degree, fieldOfStudy].filter(Boolean).join(" in ");
          return {
            id: edu.id,
            institution: edu.institution.trim(),
            degreeLine,
            degree,
            fieldOfStudy,
            location: edu.location.trim(),
            dateRange: formatDateRange(edu.startDate, edu.graduationDate, edu.isCurrent),
            grade: edu.grade.trim(),
            coursework: edu.coursework.trim(),
            description: edu.description.trim(),
          };
        })
        .filter((edu) => edu.institution.length > 0 || edu.degreeLine.length > 0);

      if (items.length === 0) return null;
      return { key: "education", title, kind: "education", items };
    }

    case "skills": {
      const groups = doc.skills
        .map((group) => ({
          id: group.id,
          category: group.category.trim(),
          items: group.items
            .map((item) => ({ ...item, name: item.name.trim() }))
            .filter((item) => item.name.length > 0),
        }))
        .filter((group) => group.items.length > 0);

      if (groups.length === 0) return null;
      return { key: "skills", title, kind: "skills", groups };
    }

    case "projects": {
      const items = doc.projects
        .map((proj) => ({
          id: proj.id,
          name: proj.name.trim(),
          role: proj.role.trim(),
          technologies: proj.technologies.map((t) => t.trim()).filter(Boolean),
          dateRange: formatDateRange(proj.startDate, proj.endDate, proj.isCurrent),
          projectUrl: makeSafeLink(proj.projectUrl),
          githubUrl: makeSafeLink(proj.githubUrl),
          description: proj.description.trim(),
          highlights: cleanBullets(proj.highlights),
        }))
        .filter(
          (proj) =>
            proj.name.length > 0 || proj.description.length > 0 || proj.highlights.length > 0
        );

      if (items.length === 0) return null;
      return { key: "projects", title, kind: "projects", items };
    }

    case "certifications": {
      const items = doc.certifications
        .map((cert) => ({
          id: cert.id,
          name: cert.name.trim(),
          issuer: cert.issuer.trim(),
          dateRange: formatDateRange(cert.issueDate, cert.expirationDate, false),
          credentialId: cert.credentialId.trim(),
          credentialUrl: makeSafeLink(cert.credentialUrl),
        }))
        .filter((cert) => cert.name.length > 0 || cert.issuer.length > 0);

      if (items.length === 0) return null;
      return { key: "certifications", title, kind: "certifications", items };
    }

    case "languages": {
      const items = doc.languages
        .map((lang) => ({ ...lang, language: lang.language.trim() }))
        .filter((lang) => lang.language.length > 0);

      if (items.length === 0) return null;
      return { key: "languages", title, kind: "languages", items };
    }

    case "awards": {
      const items = doc.awards
        .map((award) => ({
          id: award.id,
          title: award.title.trim(),
          issuer: award.issuer.trim(),
          dateLabel: formatMonthYear(award.date),
          description: award.description.trim(),
        }))
        .filter((award) => award.title.length > 0 || award.issuer.length > 0);

      if (items.length === 0) return null;
      return { key: "awards", title, kind: "awards", items };
    }

    case "publications": {
      const items = doc.publications
        .map((pub) => ({
          id: pub.id,
          title: pub.title.trim(),
          publisher: pub.publisher.trim(),
          authors: pub.authors.trim(),
          dateLabel: formatMonthYear(pub.date),
          url: makeSafeLink(pub.url),
          summary: pub.summary.trim(),
        }))
        .filter((pub) => pub.title.length > 0);

      if (items.length === 0) return null;
      return { key: "publications", title, kind: "publications", items };
    }

    case "research":
    case "volunteer":
    case "leadership":
    case "training":
    case "conferences":
    case "memberships": {
      const activityKey: ActivitySectionKey = key;
      const items = normalizeActivities(doc[activityKey]);
      if (items.length === 0) return null;
      return { key: activityKey, title, kind: "activity", items };
    }

    case "interests": {
      const items = doc.interests.map((item) => item.trim()).filter(Boolean);
      if (items.length === 0) return null;
      return { key: "interests", title, kind: "interests", items };
    }

    case "references": {
      const items = doc.references
        .map((ref) => ({
          ...ref,
          name: ref.name.trim(),
          role: ref.role.trim(),
          organization: ref.organization.trim(),
          email: ref.email.trim(),
          phone: ref.phone.trim(),
          relationship: ref.relationship.trim(),
        }))
        .filter((ref) => ref.name.length > 0);

      if (items.length === 0) return null;
      return { key: "references", title, kind: "references", items };
    }
  }
}

/**
 * Single-source-of-truth view model builder shared by Browser Preview, PDF, and DOCX renderers.
 */
export function buildNormalizedCV(doc: CVDocument): NormalizedCVViewModel {
  const p = doc.personalInfo;
  const hiddenSet = new Set<SectionKey>(doc.hiddenSections);

  const locationParts = [p.city.trim(), p.country.trim()].filter(Boolean);
  const addressParts = [p.address.trim(), p.city.trim(), p.postalCode.trim(), p.country.trim()].filter(
    Boolean
  );

  const optionalDetails: Array<{ label: string; value: string }> = [];
  if (p.showOptionalPersonalFields) {
    if (p.nationality.trim()) {
      optionalDetails.push({ label: "Nationality", value: p.nationality.trim() });
    }
    if (p.dateOfBirth.trim()) {
      optionalDetails.push({ label: "Date of Birth", value: p.dateOfBirth.trim() });
    }
  }

  const personalInfo = {
    fullName: p.fullName.trim(),
    headline: p.headline.trim(),
    email: p.email.trim(),
    phone: p.phone.trim(),
    locationLine: locationParts.join(", "),
    addressLine: addressParts.join(", "),
    links: buildNormalizedLinks(doc),
    photo: doc.customization.layout.showPhoto ? p.photo : null,
    optionalDetails,
  };

  const sections: NormalizedSection[] = [];
  for (const key of doc.sectionOrder) {
    if (hiddenSet.has(key)) continue;
    const normalized = buildSection(doc, key);
    if (normalized) {
      sections.push(normalized);
    }
  }

  const hasHeaderContent =
    personalInfo.fullName.length > 0 ||
    personalInfo.headline.length > 0 ||
    personalInfo.email.length > 0 ||
    personalInfo.phone.length > 0 ||
    personalInfo.locationLine.length > 0 ||
    personalInfo.links.length > 0;

  return {
    id: doc.id,
    templateId: doc.templateId,
    personalInfo,
    sections,
    customization: doc.customization,
    hasAnyContent: hasHeaderContent || sections.length > 0,
  };
}