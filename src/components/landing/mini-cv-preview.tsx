import { FICTIONAL_DEMO_PROFILE, type ShowcaseTemplateId } from "@/components/landing/showcase-data";
import { cn } from "@/lib/utils";

interface MiniCVPreviewProps {
  templateId: ShowcaseTemplateId;
  accentColor?: string;
  size?: "card" | "modal" | "hero";
  className?: string;
}

const DEFAULT_ACCENTS: Record<ShowcaseTemplateId, string> = {
  classic: "#1E3A5F",
  modern: "#4F46E5",
  minimal: "#111827",
  executive: "#374151",
  tech: "#0F766E",
  creative: "#6D28D9",
};

export function MiniCVPreview({
  templateId,
  accentColor,
  size = "card",
  className,
}: MiniCVPreviewProps) {
  const accent = accentColor ?? DEFAULT_ACCENTS[templateId];
  const d = FICTIONAL_DEMO_PROFILE;

  const isLarge = size === "modal";
  const textScale = isLarge
    ? "text-[11px] leading-[1.45]"
    : size === "hero"
      ? "text-[9.5px] leading-[1.4]"
      : "text-[8px] leading-[1.38]";

  const paddingClass = isLarge ? "p-7 sm:p-8" : size === "hero" ? "p-5" : "p-4";

  if (templateId === "creative") {
    return (
      <div
        className={cn(
          "relative aspect-[210/297] w-full overflow-hidden rounded-sm border border-[#E5E7EB] bg-white text-[#171A23] shadow-xs select-none",
          textScale,
          className
        )}
        style={{ fontFamily: "var(--font-doc-source)" }}
      >
        <div className="grid h-full grid-cols-12">
          <aside
            className={cn(
              "col-span-4 flex flex-col justify-between border-r border-black/5",
              isLarge ? "p-5" : "p-3"
            )}
            style={{ backgroundColor: `${accent}12` }}
          >
            <div className="space-y-3">
              <div
                className={cn(
                  "flex items-center justify-center rounded-full font-semibold text-white",
                  isLarge ? "h-11 w-11 text-sm" : "h-7 w-7 text-[9px]"
                )}
                style={{ backgroundColor: accent, fontFamily: "var(--font-doc-jakarta)" }}
              >
                NR
              </div>

              <div>
                <p
                  className={cn("font-bold tracking-tight text-[#111827]", isLarge ? "text-base" : "text-[10.5px]")}
                  style={{ fontFamily: "var(--font-doc-jakarta)" }}
                >
                  {d.fullName}
                </p>
                <p className="mt-0.5 font-medium" style={{ color: accent }}>
                  {d.headline}
                </p>
              </div>

              <div className="space-y-1 border-t border-black/10 pt-2 text-[#4B5563]">
                <p className="truncate">{d.email}</p>
                <p>{d.phone}</p>
                <p>{d.location}</p>
                <p className="truncate">{d.website}</p>
              </div>

              <div className="border-t border-black/10 pt-2">
                <p
                  className="mb-1.5 font-bold uppercase tracking-wider"
                  style={{ color: accent, fontSize: isLarge ? "9px" : "7px" }}
                >
                  Skills
                </p>
                <div className="flex flex-wrap gap-1">
                  {d.skills.slice(0, 6).map((skill) => (
                    <span
                      key={skill}
                      className="rounded px-1.5 py-0.5 bg-white text-[#1F2937] border border-black/10"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-black/10 pt-2">
                <p
                  className="mb-1 font-bold uppercase tracking-wider"
                  style={{ color: accent, fontSize: isLarge ? "9px" : "7px" }}
                >
                  Languages
                </p>
                {d.languages.map((lang) => (
                  <p key={lang.name} className="text-[#374151]">
                    <span className="font-semibold">{lang.name}</span> · {lang.level}
                  </p>
                ))}
              </div>
            </div>

            <p className="text-[7px] text-[#6B7280]">Sample demonstration data</p>
          </aside>

          <div className={cn("col-span-8 space-y-3", isLarge ? "p-6" : "p-3.5")}>
            <div>
              <p
                className="font-bold uppercase tracking-wider"
                style={{ color: accent, fontSize: isLarge ? "9.5px" : "7.5px" }}
              >
                Profile
              </p>
              <p className="mt-1 text-[#374151]">{d.summary}</p>
            </div>

            <div>
              <p
                className="font-bold uppercase tracking-wider"
                style={{ color: accent, fontSize: isLarge ? "9.5px" : "7.5px" }}
              >
                Experience
              </p>
              <div className="mt-1.5 space-y-2.5">
                {d.experience.map((exp) => (
                  <div key={exp.role}>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-semibold text-[#111827]">{exp.role}</p>
                      <span className="shrink-0 text-[#6B7280]">{exp.period}</span>
                    </div>
                    <p className="text-[#4B5563]">{exp.company}</p>
                    <ul className="mt-1 list-disc space-y-0.5 pl-3.5 text-[#374151]">
                      {exp.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p
                className="font-bold uppercase tracking-wider"
                style={{ color: accent, fontSize: isLarge ? "9.5px" : "7.5px" }}
              >
                Education
              </p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <p className="font-semibold text-[#111827]">{d.education.degree}</p>
                <span className="text-[#6B7280]">{d.education.period}</span>
              </div>
              <p className="text-[#4B5563]">
                {d.education.institution} · {d.education.grade}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (templateId === "classic") {
    return (
      <div
        className={cn(
          "relative aspect-[210/297] w-full overflow-hidden rounded-sm border border-[#E5E7EB] bg-white text-[#171A23] shadow-xs select-none",
          textScale,
          paddingClass,
          className
        )}
        style={{ fontFamily: "var(--font-doc-source)" }}
      >
        <header className="border-b-2 pb-2.5 text-center" style={{ borderColor: accent }}>
          <p
            className={cn("font-bold tracking-tight text-[#111827]", isLarge ? "text-xl" : "text-[13px]")}
            style={{ fontFamily: "var(--font-doc-baskerville)" }}
          >
            {d.fullName}
          </p>
          <p className="mt-0.5 font-medium text-[#374151]">{d.headline}</p>
          <p className="mt-1 text-[#4B5563]">
            {d.location} · {d.email} · {d.phone}
          </p>
        </header>

        <div className="mt-3 space-y-2.5">
          <section>
            <p
              className="border-b border-[#D1D5DB] pb-0.5 font-bold uppercase tracking-widest"
              style={{ color: accent, fontFamily: "var(--font-doc-baskerville)", fontSize: isLarge ? "9.5px" : "7.5px" }}
            >
              Professional Summary
            </p>
            <p className="mt-1 text-[#374151]">{d.summary}</p>
          </section>

          <section>
            <p
              className="border-b border-[#D1D5DB] pb-0.5 font-bold uppercase tracking-widest"
              style={{ color: accent, fontFamily: "var(--font-doc-baskerville)", fontSize: isLarge ? "9.5px" : "7.5px" }}
            >
              Work Experience
            </p>
            <div className="mt-1.5 space-y-2">
              {d.experience.map((exp) => (
                <div key={exp.role}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-bold text-[#111827]">
                      {exp.role}, <span className="font-normal italic">{exp.company}</span>
                    </p>
                    <span className="shrink-0 text-[#4B5563]">{exp.period}</span>
                  </div>
                  <ul className="mt-0.5 list-disc space-y-0.5 pl-3.5 text-[#374151]">
                    {exp.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section>
            <p
              className="border-b border-[#D1D5DB] pb-0.5 font-bold uppercase tracking-widest"
              style={{ color: accent, fontFamily: "var(--font-doc-baskerville)", fontSize: isLarge ? "9.5px" : "7.5px" }}
            >
              Education &amp; Core Competencies
            </p>
            <div className="mt-1 flex items-baseline justify-between">
              <p className="font-semibold text-[#111827]">
                {d.education.degree} — {d.education.institution}
              </p>
              <span className="text-[#4B5563]">{d.education.period}</span>
            </div>
            <p className="mt-1 text-[#374151]">
              <span className="font-semibold">Skills:</span> {d.skills.join(", ")}
            </p>
          </section>
        </div>
      </div>
    );
  }

  if (templateId === "minimal") {
    return (
      <div
        className={cn(
          "relative aspect-[210/297] w-full overflow-hidden rounded-sm border border-[#E5E7EB] bg-white text-[#111827] shadow-xs select-none",
          textScale,
          paddingClass,
          className
        )}
        style={{ fontFamily: "var(--font-doc-inter)" }}
      >
        <header className="pb-2.5">
          <p className={cn("font-semibold tracking-tight", isLarge ? "text-xl" : "text-[13px]")}>
            {d.fullName}
          </p>
          <p className="mt-0.5 text-[#4B5563]">
            {d.headline} — {d.location}
          </p>
          <p className="mt-0.5 text-[#6B7280]">
            {d.email} / {d.phone} / {d.github}
          </p>
        </header>

        <div className="space-y-3 border-t border-[#E5E7EB] pt-2.5">
          <section>
            <p className="font-semibold uppercase tracking-[0.14em] text-[#6B7280]">Summary</p>
            <p className="mt-1 text-[#374151]">{d.summary}</p>
          </section>

          <section className="border-t border-[#F3F4F6] pt-2">
            <p className="font-semibold uppercase tracking-[0.14em] text-[#6B7280]">Experience</p>
            <div className="mt-1.5 space-y-2">
              {d.experience.map((exp) => (
                <div key={exp.role}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-semibold text-[#111827]">
                      {exp.role} · {exp.company}
                    </p>
                    <span className="shrink-0 text-[#6B7280]">{exp.period}</span>
                  </div>
                  <ul className="mt-0.5 space-y-0.5 pl-3 text-[#374151]">
                    {exp.bullets.map((bullet) => (
                      <li key={bullet}>— {bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="border-t border-[#F3F4F6] pt-2">
            <p className="font-semibold uppercase tracking-[0.14em] text-[#6B7280]">
              Education &amp; Skills
            </p>
            <p className="mt-1 font-medium text-[#111827]">
              {d.education.degree}, {d.education.institution} ({d.education.period})
            </p>
            <p className="mt-1 text-[#374151]">{d.skills.join(" · ")}</p>
          </section>
        </div>
      </div>
    );
  }

  if (templateId === "executive") {
    return (
      <div
        className={cn(
          "relative aspect-[210/297] w-full overflow-hidden rounded-sm border border-[#E5E7EB] bg-white text-[#171A23] shadow-xs select-none",
          textScale,
          className
        )}
        style={{ fontFamily: "var(--font-doc-source)" }}
      >
        <div className="h-1.5 w-full" style={{ backgroundColor: accent }} />
        <div className={paddingClass}>
          <header className="flex items-end justify-between gap-3 border-b border-[#E5E7EB] pb-2.5">
            <div>
              <p
                className={cn("font-bold tracking-tight text-[#111827]", isLarge ? "text-xl" : "text-[13px]")}
                style={{ fontFamily: "var(--font-doc-lora)" }}
              >
                {d.fullName}
              </p>
              <p className="mt-0.5 font-medium" style={{ color: accent }}>
                {d.headline}
              </p>
            </div>
            <div className="text-right text-[#4B5563]">
              <p>{d.email}</p>
              <p>{d.location}</p>
            </div>
          </header>

          <div
            className="mt-2.5 rounded-xs border-l-2 bg-[#F9FAFB] px-2.5 py-2 text-[#374151]"
            style={{ borderColor: accent }}
          >
            {d.summary}
          </div>

          <div className="mt-3 space-y-2.5">
            <section>
              <p
                className="font-bold uppercase tracking-wider text-[#111827]"
                style={{ fontFamily: "var(--font-doc-lora)" }}
              >
                Leadership Experience
              </p>
              <div className="mt-1.5 space-y-2">
                {d.experience.map((exp) => (
                  <div key={exp.role}>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-bold text-[#111827]">{exp.role}</p>
                      <span className="shrink-0 font-medium text-[#4B5563]">{exp.period}</span>
                    </div>
                    <p className="font-medium text-[#4B5563]">
                      {exp.company} · {exp.location}
                    </p>
                    <ul className="mt-0.5 list-disc space-y-0.5 pl-3.5 text-[#374151]">
                      {exp.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section className="border-t border-[#E5E7EB] pt-2">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-semibold text-[#111827]">{d.education.degree}</p>
                <span className="text-[#4B5563]">{d.education.period}</span>
              </div>
              <p className="text-[#4B5563]">
                {d.education.institution} ({d.education.grade})
              </p>
            </section>
          </div>
        </div>
      </div>
    );
  }

  if (templateId === "tech") {
    return (
      <div
        className={cn(
          "relative aspect-[210/297] w-full overflow-hidden rounded-sm border border-[#E5E7EB] bg-white text-[#171A23] shadow-xs select-none",
          textScale,
          paddingClass,
          className
        )}
        style={{ fontFamily: "var(--font-doc-inter)" }}
      >
        <header className="border-b border-[#E5E7EB] pb-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <p
              className={cn("font-bold tracking-tight text-[#111827]", isLarge ? "text-xl" : "text-[13px]")}
              style={{ fontFamily: "var(--font-doc-jakarta)" }}
            >
              {d.fullName}
            </p>
            <span
              className="rounded px-1.5 py-0.5 text-white"
              style={{
                backgroundColor: accent,
                fontFamily: "var(--font-doc-mono)",
                fontSize: isLarge ? "9px" : "6.5px",
              }}
            >
              {d.github}
            </span>
          </div>
          <p className="mt-0.5 font-medium" style={{ color: accent }}>
            {d.headline}
          </p>
          <p
            className="mt-1 text-[#4B5563]"
            style={{ fontFamily: "var(--font-doc-mono)", fontSize: isLarge ? "9.5px" : "7px" }}
          >
            {d.email} | {d.location} | {d.website}
          </p>
        </header>

        <div className="mt-2.5 space-y-2.5">
          <section>
            <p
              className="font-semibold uppercase tracking-wider"
              style={{ color: accent, fontFamily: "var(--font-doc-mono)" }}
            >
              {"// Technical Stack"}
            </p>
            <div className="mt-1 flex flex-wrap gap-1">
              {d.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded border border-[#E5E7EB] bg-[#F8FAFC] px-1.5 py-0.5 text-[#1F2937]"
                  style={{ fontFamily: "var(--font-doc-mono)", fontSize: isLarge ? "9px" : "6.5px" }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>

          <section>
            <p
              className="font-semibold uppercase tracking-wider"
              style={{ color: accent, fontFamily: "var(--font-doc-mono)" }}
            >
              {"// Engineering Experience"}
            </p>
            <div className="mt-1.5 space-y-2">
              {d.experience.map((exp) => (
                <div key={exp.role}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-semibold text-[#111827]">
                      {exp.role} <span className="font-normal text-[#4B5563]">@ {exp.company}</span>
                    </p>
                    <span
                      className="shrink-0 text-[#6B7280]"
                      style={{ fontFamily: "var(--font-doc-mono)" }}
                    >
                      {exp.period}
                    </span>
                  </div>
                  <ul className="mt-0.5 list-disc space-y-0.5 pl-3.5 text-[#374151]">
                    {exp.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section>
            <p
              className="font-semibold uppercase tracking-wider"
              style={{ color: accent, fontFamily: "var(--font-doc-mono)" }}
            >
              {"// Featured Project"}
            </p>
            <p className="mt-1 font-semibold text-[#111827]">
              {d.project.name}{" "}
              <span className="font-normal text-[#6B7280]">({d.project.stack.join(", ")})</span>
            </p>
            <p className="text-[#374151]">{d.project.summary}</p>
          </section>
        </div>
      </div>
    );
  }

  // Default: Modern
  return (
    <div
      className={cn(
        "relative aspect-[210/297] w-full overflow-hidden rounded-sm border border-[#E5E7EB] bg-white text-[#171A23] shadow-xs select-none",
        textScale,
        paddingClass,
        className
      )}
      style={{ fontFamily: "var(--font-doc-inter)" }}
    >
      <header className="border-b border-[#E5E7EB] pb-2.5">
        <p className={cn("font-bold tracking-tight text-[#111827]", isLarge ? "text-xl" : "text-[13px]")}>
          {d.fullName}
        </p>
        <p className="mt-0.5 font-semibold" style={{ color: accent }}>
          {d.headline}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[#4B5563]">
          <span>{d.email}</span>
          <span>·</span>
          <span>{d.phone}</span>
          <span>·</span>
          <span>{d.location}</span>
        </div>
      </header>

      <div className="mt-3 space-y-2.5">
        <section>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-0.5 rounded-full" style={{ backgroundColor: accent }} />
            <p className="font-bold uppercase tracking-wider text-[#111827]">Summary</p>
          </div>
          <p className="mt-1 text-[#374151]">{d.summary}</p>
        </section>

        <section>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-0.5 rounded-full" style={{ backgroundColor: accent }} />
            <p className="font-bold uppercase tracking-wider text-[#111827]">Experience</p>
          </div>
          <div className="mt-1.5 space-y-2">
            {d.experience.map((exp) => (
              <div key={exp.role}>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-semibold text-[#111827]">{exp.role}</p>
                  <span className="shrink-0 font-medium" style={{ color: accent }}>
                    {exp.period}
                  </span>
                </div>
                <p className="text-[#4B5563]">
                  {exp.company} · {exp.location}
                </p>
                <ul className="mt-0.5 list-disc space-y-0.5 pl-3.5 text-[#374151]">
                  {exp.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-0.5 rounded-full" style={{ backgroundColor: accent }} />
            <p className="font-bold uppercase tracking-wider text-[#111827]">Skills &amp; Education</p>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {d.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full px-1.5 py-0.5 font-medium"
                style={{ backgroundColor: `${accent}14`, color: accent }}
              >
                {skill}
              </span>
            ))}
          </div>
          <p className="mt-1.5 text-[#374151]">
            <span className="font-semibold text-[#111827]">{d.education.degree}</span> —{" "}
            {d.education.institution} ({d.education.period})
          </p>
        </section>
      </div>
    </div>
  );
}