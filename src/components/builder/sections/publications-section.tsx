"use client";

import { BookOpen, Plus } from "lucide-react";
import { useState } from "react";
import {
  EntryCardShell,
  FieldWrapper,
  MonthYearPicker,
} from "@/components/builder/editor/form-controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { safeOptionalUrlSchema } from "@/features/cv/schemas/cv.schema";
import { useCVStore } from "@/features/cv/state/cv-store";
import { formatMonthYear } from "@/features/cv/utils/normalize-cv";

function validateUrl(value: string): string | undefined {
  const result = safeOptionalUrlSchema.safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}

export function PublicationsSection() {
  const publications = useCVStore((state) => state.document.publications);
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
          <h2 className="text-lg font-semibold tracking-tight text-foreground">Publications</h2>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            Peer-reviewed papers, conference proceedings, technical articles, and theses.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => addEntry("publications")}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add publication</span>
        </Button>
      </div>

      {publications.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface p-8 text-center">
          <BookOpen className="h-7 w-7 text-text-secondary" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-foreground">No publications added yet</p>
          <p className="mt-1 max-w-sm text-xs text-text-secondary">
            Essential for academic CVs, research fellowships, and R&amp;D applications.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => addEntry("publications")}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add first publication</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {publications.map((entry, idx) => {
            const urlError = validateUrl(entry.url);
            const title = entry.title.trim() || "Untitled Publication";
            const dateLabel = formatMonthYear(entry.date);
            const subtitle = [entry.publisher.trim(), dateLabel].filter(Boolean).join(" · ");

            return (
              <EntryCardShell
                key={entry.id}
                title={title}
                subtitle={subtitle || "Click to edit details"}
                index={idx}
                total={publications.length}
                collapsed={Boolean(collapsedIds[entry.id])}
                onToggleCollapse={() => toggleCollapse(entry.id)}
                onMoveUp={() => reorderEntries("publications", idx, idx - 1)}
                onMoveDown={() => reorderEntries("publications", idx, idx + 1)}
                onDuplicate={() => duplicateEntry("publications", entry.id)}
                onDelete={() => removeEntry("publications", entry.id)}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldWrapper
                    id={`pub-title-${entry.id}`}
                    label="Title"
                    className="sm:col-span-2"
                  >
                    <Input
                      id={`pub-title-${entry.id}`}
                      placeholder="Paper or article title"
                      value={entry.title}
                      onChange={(event) =>
                        updateEntry("publications", entry.id, { title: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`pub-authors-${entry.id}`} label="Authors">
                    <Input
                      id={`pub-authors-${entry.id}`}
                      placeholder="e.g., N. Rahman, A. Karim"
                      value={entry.authors}
                      onChange={(event) =>
                        updateEntry("publications", entry.id, { authors: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`pub-publisher-${entry.id}`} label="Journal / Publisher">
                    <Input
                      id={`pub-publisher-${entry.id}`}
                      placeholder="e.g., IEEE Access, ACM SIGCHI"
                      value={entry.publisher}
                      onChange={(event) =>
                        updateEntry("publications", entry.id, { publisher: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <MonthYearPicker
                    idPrefix={`pub-date-${entry.id}`}
                    label="Publication date"
                    value={entry.date}
                    onChange={(date) =>
                      updateEntry("publications", entry.id, { date }, `pub-date-${entry.id}`)
                    }
                  />

                  <FieldWrapper
                    id={`pub-url-${entry.id}`}
                    label="DOI or URL (optional)"
                    error={urlError}
                  >
                    <Input
                      id={`pub-url-${entry.id}`}
                      type="url"
                      placeholder="https://doi.org/..."
                      aria-invalid={Boolean(urlError)}
                      value={entry.url}
                      onChange={(event) =>
                        updateEntry("publications", entry.id, { url: event.target.value })
                      }
                    />
                  </FieldWrapper>
                </div>

                <FieldWrapper id={`pub-summary-${entry.id}`} label="Abstract / notes (optional)">
                  <Textarea
                    id={`pub-summary-${entry.id}`}
                    rows={2}
                    placeholder="Concise summary of findings or contribution..."
                    value={entry.summary}
                    onChange={(event) =>
                      updateEntry("publications", entry.id, { summary: event.target.value })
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