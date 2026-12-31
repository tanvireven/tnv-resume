"use client";

import { Award, Plus } from "lucide-react";
import { useState } from "react";
import {
  EntryCardShell,
  FieldWrapper,
  MonthYearPicker,
} from "@/components/builder/editor/form-controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

export function CertificationsSection() {
  const certifications = useCVStore((state) => state.document.certifications);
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
          <h2 className="text-lg font-semibold tracking-tight text-foreground">Certifications</h2>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            Professional certifications, licenses, and verifiable credential IDs.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => addEntry("certifications")}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add certification</span>
        </Button>
      </div>

      {certifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface p-8 text-center">
          <Award className="h-7 w-7 text-text-secondary" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-foreground">No certifications added yet</p>
          <p className="mt-1 max-w-sm text-xs text-text-secondary">
            Add industry-recognized certifications, cloud credentials, or regulatory licenses.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => addEntry("certifications")}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add first certification</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {certifications.map((entry, idx) => {
            const dateError = isEndDateBeforeStartDate(entry.issueDate, entry.expirationDate, false)
              ? "Expiration date cannot be earlier than issue date."
              : undefined;
            const urlError = validateUrl(entry.credentialUrl);

            const title = entry.name.trim() || "Untitled Certification";
            const period = formatDateRange(entry.issueDate, entry.expirationDate, false);
            const subtitle = [entry.issuer.trim(), period].filter(Boolean).join(" · ");

            return (
              <EntryCardShell
                key={entry.id}
                title={title}
                subtitle={subtitle || "Click to edit details"}
                index={idx}
                total={certifications.length}
                collapsed={Boolean(collapsedIds[entry.id])}
                onToggleCollapse={() => toggleCollapse(entry.id)}
                onMoveUp={() => reorderEntries("certifications", idx, idx - 1)}
                onMoveDown={() => reorderEntries("certifications", idx, idx + 1)}
                onDuplicate={() => duplicateEntry("certifications", entry.id)}
                onDelete={() => removeEntry("certifications", entry.id)}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldWrapper
                    id={`cert-name-${entry.id}`}
                    label="Certification name"
                    className="sm:col-span-2"
                  >
                    <Input
                      id={`cert-name-${entry.id}`}
                      placeholder="e.g., AWS Certified Developer — Associate"
                      value={entry.name}
                      onChange={(event) =>
                        updateEntry("certifications", entry.id, { name: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`cert-issuer-${entry.id}`} label="Issuing organization">
                    <Input
                      id={`cert-issuer-${entry.id}`}
                      placeholder="e.g., Amazon Web Services"
                      value={entry.issuer}
                      onChange={(event) =>
                        updateEntry("certifications", entry.id, { issuer: event.target.value })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`cert-id-${entry.id}`} label="Credential ID (optional)">
                    <Input
                      id={`cert-id-${entry.id}`}
                      placeholder="e.g., CERT-2024-9812"
                      value={entry.credentialId}
                      onChange={(event) =>
                        updateEntry("certifications", entry.id, {
                          credentialId: event.target.value,
                        })
                      }
                    />
                  </FieldWrapper>

                  <MonthYearPicker
                    idPrefix={`cert-issue-${entry.id}`}
                    label="Issue date"
                    value={entry.issueDate}
                    onChange={(issueDate) =>
                      updateEntry("certifications", entry.id, { issueDate }, `cert-date-${entry.id}`)
                    }
                  />

                  <MonthYearPicker
                    idPrefix={`cert-exp-${entry.id}`}
                    label="Expiration date (optional)"
                    value={entry.expirationDate}
                    error={dateError}
                    onChange={(expirationDate) =>
                      updateEntry(
                        "certifications",
                        entry.id,
                        { expirationDate },
                        `cert-date-${entry.id}`
                      )
                    }
                  />

                  <FieldWrapper
                    id={`cert-url-${entry.id}`}
                    label="Credential verification URL (optional)"
                    error={urlError}
                    className="sm:col-span-2"
                  >
                    <Input
                      id={`cert-url-${entry.id}`}
                      type="url"
                      placeholder="https://verify.example/credential"
                      aria-invalid={Boolean(urlError)}
                      value={entry.credentialUrl}
                      onChange={(event) =>
                        updateEntry("certifications", entry.id, {
                          credentialUrl: event.target.value,
                        })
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