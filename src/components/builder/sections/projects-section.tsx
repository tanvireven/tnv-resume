"use client";

import { FolderGit2, Plus, X } from "lucide-react";
import { useState } from "react";
import {
  BulletListEditor,
  EntryCardShell,
  FieldWrapper,
  MonthYearPicker,
} from "@/components/builder/editor/form-controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  isEndDateBeforeStartDate,
  safeOptionalUrlSchema,
} from "@/features/cv/schemas/cv.schema";
import { useCVStore } from "@/features/cv/state/cv-store";
import { formatDateRange } from "@/features/cv/utils/normalize-cv";

function validateUrl(value: string): string | undefined {
  const result = safeOptionalUrlSchema.safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}

export function ProjectsSection() {
  const projects = useCVStore((state) => state.document.projects);
  const addEntry = useCVStore((state) => state.addEntry);
  const updateEntry = useCVStore((state) => state.updateEntry);
  const removeEntry = useCVStore((state) => state.removeEntry);
  const duplicateEntry = useCVStore((state) => state.duplicateEntry);
  const reorderEntries = useCVStore((state) => state.reorderEntries);

  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const [techInputs, setTechInputs] = useState<Record<string, string>>({});

  function toggleCollapse(id: string) {
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleAddTech(projectId: string) {
    const raw = (techInputs[projectId] ?? "").trim();
    if (!raw) return;

    const project = projects.find((item) => item.id === projectId);
    if (!project) return;

    const parts = raw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const existing = new Set(project.technologies.map((t) => t.toLowerCase()));
    const merged = [...project.technologies];
    for (const tech of parts) {
      if (!existing.has(tech.toLowerCase())) {
        existing.add(tech.toLowerCase());
        merged.push(tech);
      }
    }

    updateEntry("projects", projectId, { technologies: merged.slice(0, 30) }, `proj-tech-${projectId}`);
    setTechInputs((prev) => ({ ...prev, [projectId]: "" }));
  }

  function handleRemoveTech(projectId: string, techName: string) {
    const project = projects.find((item) => item.id === projectId);
    if (!project) return;

    updateEntry(
      "projects",
      projectId,
      { technologies: project.technologies.filter((t) => t !== techName) },
      `proj-tech-${projectId}`
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">Projects</h2>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            Showcase technical builds, academic capstones, open-source tools, or portfolio case
            studies.
          </p>
        </div>

        <Button type="button" variant="primary" size="sm" onClick={() => addEntry("projects")}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add project</span>
        </Button>
      </div>

      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface p-8 text-center">
          <FolderGit2 className="h-7 w-7 text-text-secondary" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-foreground">No projects added yet</p>
          <p className="mt-1 max-w-sm text-xs text-text-secondary">
            Highlight software systems, engineering prototypes, or client deliverables with clear
            technology stacks and links.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => addEntry("projects")}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add first project</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {projects.map((entry, idx) => {
            const dateError = isEndDateBeforeStartDate(
              entry.startDate,
              entry.endDate,
              entry.isCurrent
            )
              ? "End date cannot be earlier than start date."
              : undefined;
            const projectUrlError = validateUrl(entry.projectUrl);
            const githubUrlError = validateUrl(entry.githubUrl);

            const title = entry.name.trim() || "Untitled Project";
            const period = formatDateRange(entry.startDate, entry.endDate, entry.isCurrent);
            const subtitle = [entry.role.trim(), period].filter(Boolean).join(" · ");

            return (
              <EntryCardShell
                key={entry.id}
                title={title}
                subtitle={subtitle || "Click to edit details"}
                index={idx}
                total={projects.length}
                collapsed={Boolean(collapsedIds[entry.id])}
                onToggleCollapse={() => toggleCollapse(entry.id)}
                onMoveUp={() => reorderEntries("projects", idx, idx - 1)}
                onMoveDown={() => reorderEntries("projects", idx, idx + 1)}
                onDuplicate={() => duplicateEntry("projects", entry.id)}
                onDelete={() => removeEntry("projects", entry.id)}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldWrapper id={`proj-name-${entry.id}`} label="Project name">
                    <Input
                      id={`proj-name-${entry.id}`}
                      placeholder="e.g., LedgerFlow Open CLI"
                      value={entry.name}
                      onChange={(event) =>
                        updateEntry("projects", entry.id, { name: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`proj-role-${entry.id}`} label="Role (optional)">
                    <Input
                      id={`proj-role-${entry.id}`}
                      placeholder="e.g., Creator & Lead Developer"
                      value={entry.role}
                      onChange={(event) =>
                        updateEntry("projects", entry.id, { role: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <MonthYearPicker
                    idPrefix={`proj-start-${entry.id}`}
                    label="Start date"
                    value={entry.startDate}
                    onChange={(startDate) =>
                      updateEntry("projects", entry.id, { startDate }, `proj-date-${entry.id}`)
                    }
                  />

                  <div className="space-y-2">
                    <MonthYearPicker
                      idPrefix={`proj-end-${entry.id}`}
                      label="End date"
                      value={entry.endDate}
                      disabled={entry.isCurrent}
                      error={dateError}
                      onChange={(endDate) =>
                        updateEntry("projects", entry.id, { endDate }, `proj-date-${entry.id}`)
                      }
                    />
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-text-secondary">
                      <input
                        type="checkbox"
                        checked={entry.isCurrent}
                        onChange={(event) =>
                          updateEntry(
                            "projects",
                            entry.id,
                            { isCurrent: event.target.checked },
                            `proj-current-${entry.id}`
                          )
                        }
                        className="h-3.5 w-3.5 rounded border-border accent-primary"
                      />
                      <span>Ongoing / actively maintained</span>
                    </label>
                  </div>

                  <FieldWrapper
                    id={`proj-url-${entry.id}`}
                    label="Project URL (optional)"
                    error={projectUrlError}
                  >
                    <Input
                      id={`proj-url-${entry.id}`}
                      type="url"
                      placeholder="https://project.example"
                      aria-invalid={Boolean(projectUrlError)}
                      value={entry.projectUrl}
                      onChange={(event) =>
                        updateEntry("projects", entry.id, { projectUrl: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper
                    id={`proj-gh-${entry.id}`}
                    label="GitHub URL (optional)"
                    error={githubUrlError}
                  >
                    <Input
                      id={`proj-gh-${entry.id}`}
                      type="url"
                      placeholder="https://github.com/username/repo"
                      aria-invalid={Boolean(githubUrlError)}
                      value={entry.githubUrl}
                      onChange={(event) =>
                        updateEntry("projects", entry.id, { githubUrl: event.target.value })
                      }
                    />
                  </FieldWrapper>
                </div>

                {/* Technologies */}
                <div className="space-y-2">
                  <FieldWrapper
                    id={`proj-tech-${entry.id}`}
                    label="Technologies used"
                    hint="Press Enter or click Add (comma-separated values supported)."
                  >
                    <div className="flex items-center gap-2">
                      <Input
                        id={`proj-tech-${entry.id}`}
                        placeholder="e.g., Next.js, TypeScript, PostgreSQL"
                        value={techInputs[entry.id] ?? ""}
                        onChange={(event) =>
                          setTechInputs((prev) => ({ ...prev, [entry.id]: event.target.value }))
                        }
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            handleAddTech(entry.id);
                          }
                        }}
                      />
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => handleAddTech(entry.id)}
                      >
                        Add
                      </Button>
                    </div>
                  </FieldWrapper>

                  {entry.technologies.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {entry.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-0.5 text-xs font-medium text-foreground"
                        >
                          <span>{tech}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTech(entry.id, tech)}
                            aria-label={`Remove technology ${tech}`}
                            className="rounded p-0.5 text-text-secondary hover:text-error"
                          >
                            <X className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>

                <FieldWrapper id={`proj-desc-${entry.id}`} label="Project description">
                  <Textarea
                    id={`proj-desc-${entry.id}`}
                    rows={2}
                    placeholder="Briefly explain the problem solved and core architecture..."
                    value={entry.description}
                    onChange={(event) =>
                      updateEntry("projects", entry.id, { description: event.target.value })
                    }
                  />
                </FieldWrapper>

                <BulletListEditor
                  label="Key outcomes & highlights"
                  items={entry.highlights}
                  placeholder="e.g., Achieved 96% test coverage across schema validation modules..."
                  onChange={(highlights) =>
                    updateEntry("projects", entry.id, { highlights }, `proj-bullets-${entry.id}`)
                  }
                />
              </EntryCardShell>
            );
          })}
        </div>
      )}
    </div>
  );
}