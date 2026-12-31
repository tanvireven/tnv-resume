import { DEFAULT_SECTION_ORDER } from "@/config/palettes";
import { getTemplateDefaultCustomization } from "@/features/cv/defaults/customization";
import {
  CV_SCHEMA_VERSION,
  type CVDocument,
  type TemplateId,
} from "@/features/cv/types/cv";

/**
 * Realistic, strictly fictional demonstration CV for exploring the editor and templates.
 */
export function createDemoCVDocument(templateId: TemplateId = "modern"): CVDocument {
  return {
    id: "cv_demo_nadia_rahman",
    schemaVersion: CV_SCHEMA_VERSION,
    personalInfo: {
      fullName: "Nadia Rahman",
      headline: "Senior Full-Stack Software Engineer",
      email: "nadia.rahman@example.com",
      phone: "+44 20 7946 0182",
      address: "",
      city: "London",
      country: "United Kingdom",
      postalCode: "EC2A 4NE",
      website: "https://nadiarahman.example",
      linkedin: "https://linkedin.com/in/nadia-rahman-demo",
      github: "https://github.com/nadia-rahman-demo",
      portfolio: "",
      customLinks: [],
      photo: null,
      showOptionalPersonalFields: false,
      nationality: "",
      dateOfBirth: "",
    },
    summary:
      "Software engineer with 6+ years of experience designing reliable TypeScript web platforms, relational data models, and accessible user interfaces for regulated fintech and logistics organizations. Focused on maintainable architecture, verifiable quality gates, and clear cross-functional documentation.",
    experience: [
      {
        id: "demo_exp_1",
        jobTitle: "Lead Frontend Engineer",
        company: "Northbridge Financial Systems (Demo)",
        employmentType: "Full-time",
        location: "London, UK",
        startDate: { year: 2023, month: 3 },
        endDate: { year: null, month: null },
        isCurrent: true,
        description:
          "Lead frontend architecture for a treasury operations portal serving institutional finance teams.",
        highlights: [
          "Re-architected core reporting workspace in Next.js and TypeScript, reducing client JavaScript payload by 34%.",
          "Directed WCAG 2.2 AA accessibility remediation across 40+ data entry and approval workflows.",
          "Established Vitest and Playwright CI quality gates, cutting regression escapes by 52%.",
        ],
      },
      {
        id: "demo_exp_2",
        jobTitle: "Full-Stack Software Developer",
        company: "Kestrel Logistics Tech (Demo)",
        employmentType: "Full-time",
        location: "Manchester, UK",
        startDate: { year: 2020, month: 7 },
        endDate: { year: 2023, month: 2 },
        isCurrent: false,
        description:
          "Built shipment scheduling APIs, PostgreSQL reporting schemas, and automated customs document generators.",
        highlights: [
          "Designed normalized PostgreSQL tables handling 1.2M daily parcel status events with sub-80ms query latency.",
          "Implemented deterministic PDF and Word manifest exporters replacing error-prone manual spreadsheets.",
          "Mentored 3 junior engineers through structured code reviews and pairing sessions.",
        ],
      },
    ],
    education: [
      {
        id: "demo_edu_1",
        institution: "University of Leeds (Demo)",
        degree: "B.Sc. (Hons)",
        fieldOfStudy: "Computer Science",
        location: "Leeds, UK",
        startDate: { year: 2016, month: 9 },
        graduationDate: { year: 2020, month: 6 },
        isCurrent: false,
        grade: "First-Class Honours (3.88 / 4.00)",
        coursework: "Distributed Systems, Relational Databases, Human-Computer Interaction, Algorithms",
        description: "Final-year dissertation on deterministic client-side document rendering.",
      },
    ],
    skills: [
      {
        id: "demo_sg_1",
        category: "Languages & Frameworks",
        items: [
          { id: "demo_sk_1", name: "TypeScript", level: "expert" },
          { id: "demo_sk_2", name: "React", level: "expert" },
          { id: "demo_sk_3", name: "Next.js", level: "expert" },
          { id: "demo_sk_4", name: "Node.js", level: "advanced" },
          { id: "demo_sk_5", name: "Python", level: "intermediate" },
        ],
      },
      {
        id: "demo_sg_2",
        category: "Data, Testing & Tooling",
        items: [
          { id: "demo_sk_6", name: "PostgreSQL", level: "advanced" },
          { id: "demo_sk_7", name: "Tailwind CSS", level: "expert" },
          { id: "demo_sk_8", name: "Playwright", level: "advanced" },
          { id: "demo_sk_9", name: "Vitest", level: "advanced" },
          { id: "demo_sk_10", name: "GitHub Actions", level: "advanced" },
        ],
      },
    ],
    projects: [
      {
        id: "demo_proj_1",
        name: "LedgerFlow Open CLI",
        role: "Creator & Maintainer",
        technologies: ["TypeScript", "Zod", "PostgreSQL", "Vitest"],
        startDate: { year: 2024, month: 1 },
        endDate: { year: null, month: null },
        isCurrent: true,
        projectUrl: "https://ledgerflow.example",
        githubUrl: "https://github.com/nadia-rahman-demo/ledgerflow",
        description:
          "Open-source CSV-to-ledger reconciliation utility enforcing strict schema validation and idempotent batch imports.",
        highlights: [
          "Validates multi-currency accounting exports locally with detailed row-level error diagnostics.",
          "Achieved 96% unit test coverage across currency rounding and ledger balancing rules.",
        ],
      },
    ],
    certifications: [
      {
        id: "demo_cert_1",
        name: "AWS Certified Developer — Associate (Demo)",
        issuer: "Amazon Web Services",
        issueDate: { year: 2022, month: 11 },
        expirationDate: { year: 2025, month: 11 },
        credentialId: "DEMO-AWS-2022-8841",
        credentialUrl: "https://aws.amazon.com/certification",
      },
    ],
    languages: [
      { id: "demo_lang_1", language: "English", proficiency: "Native / Bilingual" },
      { id: "demo_lang_2", language: "French", proficiency: "Professional Working" },
    ],
    awards: [
      {
        id: "demo_award_1",
        title: "Dean's List for Academic Excellence (Demo)",
        issuer: "University of Leeds",
        date: { year: 2020, month: 6 },
        description: "Awarded for ranking in the top 5% of the Computer Science graduating cohort.",
      },
    ],
    publications: [],
    research: [],
    volunteer: [],
    leadership: [],
    training: [],
    conferences: [],
    memberships: [],
    interests: ["Accessible Design Systems", "Open-Source Tooling", "Technical Writing"],
    references: [],
    customSections: [],
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    hiddenSections: [
      "publications",
      "research",
      "volunteer",
      "leadership",
      "training",
      "conferences",
      "memberships",
      "interests",
      "references",
    ],
    templateId,
    customization: getTemplateDefaultCustomization(templateId),
  };
}