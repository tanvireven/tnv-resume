"use client";

import { GraduationCap, Plus } from "lucide-react";
import { useState } from "react";
import {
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

export function EducationSection() {
  const education = useCVStore((state) => state.document.education);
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
          <h2 className="text-lg font-semibold tracking-tight text-foreground">Education</h2>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            Academic degrees, institutions, grades/CGPA, and relevant coursework.
          </p>
        </div>

        <Button type="button" variant="primary" size="sm" onClick={() => addEntry("education")}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add education</span>
        </Button>
      </div>

      {education.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface p-8 text-center">
          <GraduationCap className="h-7 w-7 text-text-secondary" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-foreground">No education entries yet</p>
          <p className="mt-1 max-w-sm text-xs text-text-secondary">
            Add university degrees, diplomas, or ongoing academic programs.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => addEntry("education")}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add first degree</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {education.map((entry, idx) => {
            const dateError = isEndDateBeforeStartDate(
              entry.startDate,
              entry.graduationDate,
              entry.isCurrent
            )
              ? "Graduation date cannot be earlier than start date."
              : undefined;

            const title =
              [entry.degree.trim(), entry.fieldOfStudy.trim()].filter(Boolean).join(" in ") ||
              entry.institution.trim() ||
              "Untitled Education";
            const period = formatDateRange(entry.startDate, entry.graduationDate, entry.isCurrent);
            const subtitle = [entry.institution.trim(), period].filter(Boolean).join(" · ");

            return (
              <EntryCardShell
                key={entry.id}
                title={title}
                subtitle={subtitle || "Click to edit details"}
                index={idx}
                total={education.length}
                collapsed={Boolean(collapsedIds[entry.id])}
                onToggleCollapse={() => toggleCollapse(entry.id)}
                onMoveUp={() => reorderEntries("education", idx, idx - 1)}
                onMoveDown={() => reorderEntries("education", idx, idx + 1)}
                onDuplicate={() => duplicateEntry("education", entry.id)}
                onDelete={() => removeEntry("education", entry.id)}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldWrapper
                    id={`edu-inst-${entry.id}`}
                    label="Institution"
                    className="sm:col-span-2"
                  >
                    <Input
                      id={`edu-inst-${entry.id}`}
                      placeholder="e.g., University of Leeds"
                      value={entry.institution}
                      onChange={(event) =>
                        updateEntry("education", entry.id, { institution: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`edu-degree-${entry.id}`} label="Degree">
                    <Input
                      id={`edu-degree-${entry.id}`}
                      placeholder="e.g., B.Sc., M.Sc., Diploma"
                      value={entry.degree}
                      onChange={(event) =>
                        updateEntry("education", entry.id, { degree: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`edu-field-${entry.id}`} label="Field of study">
                    <Input
                      id={`edu-field-${entry.id}`}
                      placeholder="e.g., Computer Science & Engineering"
                      value={entry.fieldOfStudy}
                      onChange={(event) =>
                        updateEntry("education", entry.id, { fieldOfStudy: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`edu-loc-${entry.id}`} label="Location">
                    <Input
                      id={`edu-loc-${entry.id}`}
                      placeholder="City, Country"
                      value={entry.location}
                      onChange={(event) =>
                        updateEntry("education", entry.id, { location: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`edu-grade-${entry.id}`} label="Grade / CGPA (optional)">
                    <Input
                      id={`edu-grade-${entry.id}`}
                      placeholder="e.g., 3.85 / 4.00 or First-Class Honours"
                      value={entry.grade}
                      onChange={(event) =>
                        updateEntry("education", entry.id, { grade: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <MonthYearPicker
                    idPrefix={`edu-start-${entry.id}`}
                    label="Start date"
                    value={entry.startDate}
                    onChange={(startDate) =>
                      updateEntry("education", entry.id, { startDate }, `edu-date-${entry.id}`)
                    }
                  />

                  <div className="space-y-2">
                    <MonthYearPicker
                      idPrefix={`edu-grad-${entry.id}`}
                      label="Graduation date"
                      value={entry.graduationDate}
                      disabled={entry.isCurrent}
                      error={dateError}
                      onChange={(graduationDate) =>
                        updateEntry(
                          "education",
                          entry.id,
                          { graduationDate },
                          `edu-date-${entry.id}`
                        )
                      }
                    />
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-text-secondary">
                      <input
                        type="checkbox"
                        checked={entry.isCurrent}
                        onChange={(event) =>
                          updateEntry(
                            "education",
                            entry.id,
                            { isCurrent: event.target.checked },
                            `edu-current-${entry.id}`
                          )
                        }
                        className="h-3.5 w-3.5 rounded border-border accent-primary"
                      />
                      <span>Currently enrolled</span>
                    </label>
                  </div>
                </div>

                <FieldWrapper
                  id={`edu-coursework-${entry.id}`}
                  label="Relevant coursework (optional)"
                >
                  <Input
                    id={`edu-coursework-${entry.id}`}
                    placeholder="e.g., Data Structures, Relational Databases, Operating Systems"
                    value={entry.coursework}
                    onChange={(event) =>
                      updateEntry("education", entry.id, { coursework: event.target.value })
                    }
                  />
                </FieldWrapper>

                <FieldWrapper
                  id={`edu-desc-${entry.id}`}
                  label="Thesis, honors, or notes (optional)"
                >
                  <Textarea
                    id={`edu-desc-${entry.id}`}
                    rows={2}
                    placeholder="Dissertation topic, scholarships, or academic society notes..."
                    value={entry.description}
                    onChange={(event) =>
                      updateEntry("education", entry.id, { description: event.target.value })
                    }
                  />
                </FieldWrapper>
              </EntryCardShell>
            );
          })}
        </div>
      )}
    </div>
  );
}