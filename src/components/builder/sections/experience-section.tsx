"use client";

import { Briefcase, Plus } from "lucide-react";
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
import { isEndDateBeforeStartDate } from "@/features/cv/schemas/cv.schema";
import { useCVStore } from "@/features/cv/state/cv-store";
import { formatDateRange } from "@/features/cv/utils/normalize-cv";

export function ExperienceSection() {
  const experience = useCVStore((state) => state.document.experience);
  const addEntry = useCVStore((state) => state.addEntry);
  const updateEntry = useCVStore((state) => state.updateEntry);
  const removeEntry = useCVStore((state) => state.removeEntry);
  const duplicateEntry = useCVStore((state) => state.duplicateEntry);
  const reorderEntries = useCVStore((state) => state.reorderEntries);

  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});

  function toggleCollapse(id: string) {
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">Work Experience</h2>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            List roles in reverse-chronological order with concise, concrete achievement bullets.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => addEntry("experience")}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add experience</span>
        </Button>
      </div>

      {experience.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface p-8 text-center">
          <Briefcase className="h-7 w-7 text-text-secondary" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-foreground">No work experience added yet</p>
          <p className="mt-1 max-w-sm text-xs text-text-secondary">
            Include full-time positions, internships, freelance contracts, or relevant part-time
            roles.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => addEntry("experience")}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add first role</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {experience.map((entry, idx) => {
            const dateError = isEndDateBeforeStartDate(
              entry.startDate,
              entry.endDate,
              entry.isCurrent
            )
              ? "End date cannot be earlier than start date."
              : undefined;

            const title = entry.jobTitle.trim() || "Untitled Role";
            const period = formatDateRange(entry.startDate, entry.endDate, entry.isCurrent);
            const subtitle = [entry.company.trim(), period].filter(Boolean).join(" · ");

            return (
              <EntryCardShell
                key={entry.id}
                title={title}
                subtitle={subtitle || "Click to edit details"}
                index={idx}
                total={experience.length}
                collapsed={Boolean(collapsedIds[entry.id])}
                onToggleCollapse={() => toggleCollapse(entry.id)}
                onMoveUp={() => reorderEntries("experience", idx, idx - 1)}
                onMoveDown={() => reorderEntries("experience", idx, idx + 1)}
                onDuplicate={() => duplicateEntry("experience", entry.id)}
                onDelete={() => removeEntry("experience", entry.id)}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldWrapper id={`exp-title-${entry.id}`} label="Job title">
                    <Input
                      id={`exp-title-${entry.id}`}
                      placeholder="e.g., Software Engineer"
                      value={entry.jobTitle}
                      onChange={(event) =>
                        updateEntry("experience", entry.id, { jobTitle: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`exp-company-${entry.id}`} label="Company / Organization">
                    <Input
                      id={`exp-company-${entry.id}`}
                      placeholder="e.g., Northbridge Systems"
                      value={entry.company}
                      onChange={(event) =>
                        updateEntry("experience", entry.id, { company: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`exp-type-${entry.id}`} label="Employment type (optional)">
                    <Input
                      id={`exp-type-${entry.id}`}
                      placeholder="Full-time, Internship, Contract..."
                      value={entry.employmentType}
                      onChange={(event) =>
                        updateEntry("experience", entry.id, {
                          employmentType: event.target.value,
                        })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`exp-loc-${entry.id}`} label="Location">
                    <Input
                      id={`exp-loc-${entry.id}`}
                      placeholder="City, Country or Remote"
                      value={entry.location}
                      onChange={(event) =>
                        updateEntry("experience", entry.id, { location: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <MonthYearPicker
                    idPrefix={`exp-start-${entry.id}`}
                    label="Start date"
                    value={entry.startDate}
                    onChange={(startDate) =>
                      updateEntry("experience", entry.id, { startDate }, `exp-date-${entry.id}`)
                    }
                  />

                  <div className="space-y-2">
                    <MonthYearPicker
                      idPrefix={`exp-end-${entry.id}`}
                      label="End date"
                      value={entry.endDate}
                      disabled={entry.isCurrent}
                      error={dateError}
                      onChange={(endDate) =>
                        updateEntry("experience", entry.id, { endDate }, `exp-date-${entry.id}`)
                      }
                    />
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-text-secondary">
                      <input
                        type="checkbox"
                        checked={entry.isCurrent}
                        onChange={(event) =>
                          updateEntry(
                            "experience",
                            entry.id,
                            { isCurrent: event.target.checked },
                            `exp-current-${entry.id}`
                          )
                        }
                        className="h-3.5 w-3.5 rounded border-border accent-primary"
                      />
                      <span>I currently work here (displays &ldquo;Present&rdquo;)</span>
                    </label>
                  </div>
                </div>

                <FieldWrapper
                  id={`exp-desc-${entry.id}`}
                  label="Role overview (optional)"
                  hint="Brief 1–2 line summary of team scope before listing bullet achievements."
                >
                  <Textarea
                    id={`exp-desc-${entry.id}`}
                    rows={2}
                    placeholder="Concise context about the team or product..."
                    value={entry.description}
                    onChange={(event) =>
                      updateEntry("experience", entry.id, { description: event.target.value })
                    }
                  />
                </FieldWrapper>

                <BulletListEditor
                  label="Key achievements"
                  items={entry.highlights}
                  placeholder="e.g., Reduced report export latency by 38% by indexing query filters..."
                  onChange={(highlights) =>
                    updateEntry("experience", entry.id, { highlights }, `exp-bullets-${entry.id}`)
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