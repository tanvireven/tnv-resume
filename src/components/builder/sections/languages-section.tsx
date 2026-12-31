"use client";

import { ArrowDown, ArrowUp, Languages, Plus, Trash2 } from "lucide-react";
import { FieldWrapper } from "@/components/builder/editor/form-controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCVStore } from "@/features/cv/state/cv-store";
import {
  LANGUAGE_PROFICIENCY_LEVELS,
  type LanguageProficiency,
} from "@/features/cv/types/cv";

export function LanguagesSection() {
  const languages = useCVStore((state) => state.document.languages);
  const addEntry = useCVStore((state) => state.addEntry);
  const updateEntry = useCVStore((state) => state.updateEntry);
  const removeEntry = useCVStore((state) => state.removeEntry);
  const reorderEntries = useCVStore((state) => state.reorderEntries);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">Languages</h2>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            Spoken and written languages with clear proficiency levels.
          </p>
        </div>

        <Button type="button" variant="primary" size="sm" onClick={() => addEntry("languages")}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add language</span>
        </Button>
      </div>

      {languages.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface p-8 text-center">
          <Languages className="h-7 w-7 text-text-secondary" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-foreground">No languages added yet</p>
          <p className="mt-1 max-w-sm text-xs text-text-secondary">
            List languages relevant to the roles or international teams you are applying to.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => addEntry("languages")}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add first language</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {languages.map((entry, idx) => (
            <div
              key={entry.id}
              className="rounded-lg border border-border bg-surface p-4 shadow-2xs"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                <FieldWrapper
                  id={`lang-name-${entry.id}`}
                  label="Language"
                  className="sm:col-span-5"
                >
                  <Input
                    id={`lang-name-${entry.id}`}
                    placeholder="e.g., English, Bengali, German"
                    value={entry.language}
                    onChange={(event) =>
                      updateEntry("languages", entry.id, { language: event.target.value })
                    }
                  />
                </FieldWrapper>

                <FieldWrapper
                  id={`lang-prof-${entry.id}`}
                  label="Proficiency"
                  className="sm:col-span-5"
                >
                  <select
                    id={`lang-prof-${entry.id}`}
                    value={entry.proficiency}
                    onChange={(event) =>
                      updateEntry(
                        "languages",
                        entry.id,
                        { proficiency: event.target.value as LanguageProficiency },
                        `lang-prof-${entry.id}`
                      )
                    }
                    className="h-9 w-full rounded-md border border-border bg-surface px-2.5 text-sm text-foreground shadow-2xs focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
                  >
                    {LANGUAGE_PROFICIENCY_LEVELS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </FieldWrapper>

                <div className="flex items-center justify-end gap-1 sm:col-span-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    disabled={idx === 0}
                    onClick={() => reorderEntries("languages", idx, idx - 1)}
                    aria-label="Move language up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    disabled={idx === languages.length - 1}
                    onClick={() => reorderEntries("languages", idx, idx + 1)}
                    aria-label="Move language down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-text-secondary hover:text-error"
                    onClick={() => removeEntry("languages", entry.id)}
                    aria-label="Remove language"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}