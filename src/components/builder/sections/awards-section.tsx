"use client";

import { Plus, Trophy } from "lucide-react";
import { useState } from "react";
import {
  EntryCardShell,
  FieldWrapper,
  MonthYearPicker,
} from "@/components/builder/editor/form-controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCVStore } from "@/features/cv/state/cv-store";
import { formatMonthYear } from "@/features/cv/utils/normalize-cv";

export function AwardsSection() {
  const awards = useCVStore((state) => state.document.awards);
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
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Awards &amp; Honors
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            Scholarships, dean&apos;s lists, hackathon placements, and professional honors.
          </p>
        </div>

        <Button type="button" variant="primary" size="sm" onClick={() => addEntry("awards")}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add award</span>
        </Button>
      </div>

      {awards.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface p-8 text-center">
          <Trophy className="h-7 w-7 text-text-secondary" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-foreground">No awards added yet</p>
          <p className="mt-1 max-w-sm text-xs text-text-secondary">
            Adding an award automatically makes this section visible on your CV.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => addEntry("awards")}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add first award</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {awards.map((entry, idx) => {
            const title = entry.title.trim() || "Untitled Award";
            const dateLabel = formatMonthYear(entry.date);
            const subtitle = [entry.issuer.trim(), dateLabel].filter(Boolean).join(" · ");

            return (
              <EntryCardShell
                key={entry.id}
                title={title}
                subtitle={subtitle || "Click to edit details"}
                index={idx}
                total={awards.length}
                collapsed={Boolean(collapsedIds[entry.id])}
                onToggleCollapse={() => toggleCollapse(entry.id)}
                onMoveUp={() => reorderEntries("awards", idx, idx - 1)}
                onMoveDown={() => reorderEntries("awards", idx, idx + 1)}
                onDuplicate={() => duplicateEntry("awards", entry.id)}
                onDelete={() => removeEntry("awards", entry.id)}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldWrapper
                    id={`award-title-${entry.id}`}
                    label="Award title"
                    className="sm:col-span-2"
                  >
                    <Input
                      id={`award-title-${entry.id}`}
                      placeholder="e.g., Dean's List for Academic Excellence"
                      value={entry.title}
                      onChange={(event) =>
                        updateEntry("awards", entry.id, { title: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`award-issuer-${entry.id}`} label="Issuing organization">
                    <Input
                      id={`award-issuer-${entry.id}`}
                      placeholder="e.g., University Faculty of Engineering"
                      value={entry.issuer}
                      onChange={(event) =>
                        updateEntry("awards", entry.id, { issuer: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <MonthYearPicker
                    idPrefix={`award-date-${entry.id}`}
                    label="Date received"
                    value={entry.date}
                    onChange={(date) =>
                      updateEntry("awards", entry.id, { date }, `award-date-${entry.id}`)
                    }
                  />
                </div>

                <FieldWrapper id={`award-desc-${entry.id}`} label="Description (optional)">
                  <Textarea
                    id={`award-desc-${entry.id}`}
                    rows={2}
                    placeholder="Context or selection criteria..."
                    value={entry.description}
                    onChange={(event) =>
                      updateEntry("awards", entry.id, { description: event.target.value })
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