"use client";

import { Layers, Plus } from "lucide-react";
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
import { CORE_SECTION_METADATA } from "@/config/palettes";
import { isEndDateBeforeStartDate } from "@/features/cv/schemas/cv.schema";
import { useCVStore } from "@/features/cv/state/cv-store";
import type { ActivitySectionKey } from "@/features/cv/types/cv";
import { formatDateRange } from "@/features/cv/utils/normalize-cv";

interface ActivitySectionProps {
  sectionKey: ActivitySectionKey;
}

const TITLE_PLACEHOLDERS: Record<ActivitySectionKey, string> = {
  research: "e.g., Undergraduate Research Assistant",
  volunteer: "e.g., Technical Mentor",
  leadership: "e.g., President, Robotics Society",
  training: "e.g., Cloud Systems Architecture Bootcamp",
  conferences: "e.g., Speaker — Modern Web Accessibility",
  memberships: "e.g., Student Member",
};

const ORG_PLACEHOLDERS: Record<ActivitySectionKey, string> = {
  research: "e.g., Embedded Systems Lab",
  volunteer: "e.g., Community Code Initiative",
  leadership: "e.g., University Engineering Association",
  training: "e.g., Linux Foundation",
  conferences: "e.g., Annual CSE Symposium",
  memberships: "e.g., IEEE / ACM",
};

export function ActivitySection({ sectionKey }: ActivitySectionProps) {
  const entries = useCVStore((state) => state.document[sectionKey]);
  const addEntry = useCVStore((state) => state.addEntry);
  const updateEntry = useCVStore((state) => state.updateEntry);
  const removeEntry = useCVStore((state) => state.removeEntry);
  const duplicateEntry = useCVStore((state) => state.duplicateEntry);
  const reorderEntries = useCVStore((state) => state.reorderEntries);

  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const meta = CORE_SECTION_METADATA[sectionKey];

  function toggleCollapse(id: string) {
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">{meta.label}</h2>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">{meta.description}</p>
        </div>

        <Button type="button" variant="primary" size="sm" onClick={() => addEntry(sectionKey)}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add entry</span>
        </Button>
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface p-8 text-center">
          <Layers className="h-7 w-7 text-text-secondary" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-foreground">
            No {meta.shortLabel.toLowerCase()} entries yet
          </p>
          <p className="mt-1 max-w-sm text-xs text-text-secondary">
            Adding your first entry automatically makes this section visible in the preview.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => addEntry(sectionKey)}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add first entry</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {entries.map((entry, idx) => {
            const dateError = isEndDateBeforeStartDate(
              entry.startDate,
              entry.endDate,
              entry.isCurrent
            )
              ? "End date cannot be earlier than start date."
              : undefined;

            const title = entry.title.trim() || `Untitled ${meta.shortLabel}`;
            const period = formatDateRange(entry.startDate, entry.endDate, entry.isCurrent);
            const subtitle = [entry.organization.trim(), period].filter(Boolean).join(" · ");

            return (
              <EntryCardShell
                key={entry.id}
                title={title}
                subtitle={subtitle || "Click to edit details"}
                index={idx}
                total={entries.length}
                collapsed={Boolean(collapsedIds[entry.id])}
                onToggleCollapse={() => toggleCollapse(entry.id)}
                onMoveUp={() => reorderEntries(sectionKey, idx, idx - 1)}
                onMoveDown={() => reorderEntries(sectionKey, idx, idx + 1)}
                onDuplicate={() => duplicateEntry(sectionKey, entry.id)}
                onDelete={() => removeEntry(sectionKey, entry.id)}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldWrapper id={`${sectionKey}-title-${entry.id}`} label="Role / Title">
                    <Input
                      id={`${sectionKey}-title-${entry.id}`}
                      placeholder={TITLE_PLACEHOLDERS[sectionKey]}
                      value={entry.title}
                      onChange={(event) =>
                        updateEntry(sectionKey, entry.id, { title: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper
                    id={`${sectionKey}-org-${entry.id}`}
                    label="Organization / Institution"
                  >
                    <Input
                      id={`${sectionKey}-org-${entry.id}`}
                      placeholder={ORG_PLACEHOLDERS[sectionKey]}
                      value={entry.organization}
                      onChange={(event) =>
                        updateEntry(sectionKey, entry.id, { organization: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper
                    id={`${sectionKey}-loc-${entry.id}`}
                    label="Location (optional)"
                    className="sm:col-span-2"
                  >
                    <Input
                      id={`${sectionKey}-loc-${entry.id}`}
                      placeholder="City, Country or Remote"
                      value={entry.location}
                      onChange={(event) =>
                        updateEntry(sectionKey, entry.id, { location: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <MonthYearPicker
                    idPrefix={`${sectionKey}-start-${entry.id}`}
                    label="Start date"
                    value={entry.startDate}
                    onChange={(startDate) =>
                      updateEntry(sectionKey, entry.id, { startDate }, `${sectionKey}-date-${entry.id}`)
                    }
                  />

                  <div className="space-y-2">
                    <MonthYearPicker
                      idPrefix={`${sectionKey}-end-${entry.id}`}
                      label="End date"
                      value={entry.endDate}
                      disabled={entry.isCurrent}
                      error={dateError}
                      onChange={(endDate) =>
                        updateEntry(sectionKey, entry.id, { endDate }, `${sectionKey}-date-${entry.id}`)
                      }
                    />
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-text-secondary">
                      <input
                        type="checkbox"
                        checked={entry.isCurrent}
                        onChange={(event) =>
                          updateEntry(
                            sectionKey,
                            entry.id,
                            { isCurrent: event.target.checked },
                            `${sectionKey}-curr-${entry.id}`
                          )
                        }
                        className="h-3.5 w-3.5 rounded border-border accent-primary"
                      />
                      <span>Ongoing / Present</span>
                    </label>
                  </div>
                </div>

                <FieldWrapper id={`${sectionKey}-desc-${entry.id}`} label="Description (optional)">
                  <Textarea
                    id={`${sectionKey}-desc-${entry.id}`}
                    rows={2}
                    placeholder="Concise summary of focus and outcomes..."
                    value={entry.description}
                    onChange={(event) =>
                      updateEntry(sectionKey, entry.id, { description: event.target.value })
                    }
                  />
                </FieldWrapper>

                <BulletListEditor
                  label="Highlights (optional)"
                  items={entry.highlights}
                  onChange={(highlights) =>
                    updateEntry(
                      sectionKey,
                      entry.id,
                      { highlights },
                      `${sectionKey}-bullets-${entry.id}`
                    )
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