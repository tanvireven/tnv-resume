"use client";

import { Plus, Users } from "lucide-react";
import { useState } from "react";
import { EntryCardShell, FieldWrapper } from "@/components/builder/editor/form-controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { optionalEmailSchema } from "@/features/cv/schemas/cv.schema";
import { useCVStore } from "@/features/cv/state/cv-store";

function validateEmail(value: string): string | undefined {
  const result = optionalEmailSchema.safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}

export function ReferencesSection() {
  const references = useCVStore((state) => state.document.references);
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
          <h2 className="text-lg font-semibold tracking-tight text-foreground">References</h2>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            Include professional or academic referees when specifically requested by an application
            (ask permission before sharing contact details).
          </p>
        </div>

        <Button type="button" variant="primary" size="sm" onClick={() => addEntry("references")}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add reference</span>
        </Button>
      </div>

      {references.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface p-8 text-center">
          <Users className="h-7 w-7 text-text-secondary" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-foreground">No references added yet</p>
          <p className="mt-1 max-w-sm text-xs text-text-secondary">
            Optional for most private-sector resumes; commonly expected for academic and government
            CVs.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => addEntry("references")}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add first reference</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {references.map((entry, idx) => {
            const emailError = validateEmail(entry.email);
            const title = entry.name.trim() || "Untitled Reference";
            const subtitle = [entry.role.trim(), entry.organization.trim()]
              .filter(Boolean)
              .join(" · ");

            return (
              <EntryCardShell
                key={entry.id}
                title={title}
                subtitle={subtitle || "Click to edit details"}
                index={idx}
                total={references.length}
                collapsed={Boolean(collapsedIds[entry.id])}
                onToggleCollapse={() => toggleCollapse(entry.id)}
                onMoveUp={() => reorderEntries("references", idx, idx - 1)}
                onMoveDown={() => reorderEntries("references", idx, idx + 1)}
                onDuplicate={() => duplicateEntry("references", entry.id)}
                onDelete={() => removeEntry("references", entry.id)}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldWrapper id={`ref-name-${entry.id}`} label="Full name">
                    <Input
                      id={`ref-name-${entry.id}`}
                      placeholder="e.g., Dr. Farhana Kabir"
                      value={entry.name}
                      onChange={(event) =>
                        updateEntry("references", entry.id, { name: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`ref-rel-${entry.id}`} label="Relationship (optional)">
                    <Input
                      id={`ref-rel-${entry.id}`}
                      placeholder="e.g., Thesis Supervisor, Direct Manager"
                      value={entry.relationship}
                      onChange={(event) =>
                        updateEntry("references", entry.id, { relationship: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`ref-role-${entry.id}`} label="Job title / Designation">
                    <Input
                      id={`ref-role-${entry.id}`}
                      placeholder="e.g., Associate Professor"
                      value={entry.role}
                      onChange={(event) =>
                        updateEntry("references", entry.id, { role: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`ref-org-${entry.id}`} label="Organization">
                    <Input
                      id={`ref-org-${entry.id}`}
                      placeholder="e.g., Department of Computer Science"
                      value={entry.organization}
                      onChange={(event) =>
                        updateEntry("references", entry.id, { organization: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`ref-email-${entry.id}`} label="Email" error={emailError}>
                    <Input
                      id={`ref-email-${entry.id}`}
                      type="email"
                      placeholder="referee@example.com"
                      aria-invalid={Boolean(emailError)}
                      value={entry.email}
                      onChange={(event) =>
                        updateEntry("references", entry.id, { email: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`ref-phone-${entry.id}`} label="Phone (optional)">
                    <Input
                      id={`ref-phone-${entry.id}`}
                      type="tel"
                      placeholder="+44 20 7946 0000"
                      value={entry.phone}
                      onChange={(event) =>
                        updateEntry("references", entry.id, { phone: event.target.value })
                      }
                    />
                  </FieldWrapper>
                </div>
              </EntryCardShell>
            );
          })}
        </div>
      )}
    </div>
  );
}