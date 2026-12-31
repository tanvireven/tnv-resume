"use client";

import { FolderPlus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  BulletListEditor,
  EntryCardShell,
  FieldWrapper,
} from "@/components/builder/editor/form-controls";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCVStore } from "@/features/cv/state/cv-store";
import type { CustomSectionItem } from "@/features/cv/types/cv";

interface CustomSectionEditorProps {
  sectionId: string;
}

export function CustomSectionEditor({ sectionId }: CustomSectionEditorProps) {
  const section = useCVStore((state) =>
    state.document.customSections.find((item) => item.id === sectionId)
  );
  const renameCustomSection = useCVStore((state) => state.renameCustomSection);
  const removeCustomSection = useCVStore((state) => state.removeCustomSection);
  const addCustomSectionItem = useCVStore((state) => state.addCustomSectionItem);
  const updateCustomSectionItem = useCVStore((state) => state.updateCustomSectionItem);
  const removeCustomSectionItem = useCVStore((state) => state.removeCustomSectionItem);
  const reorderCustomSectionItems = useCVStore((state) => state.reorderCustomSectionItems);

  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  if (!section) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-surface p-8 text-center">
        <p className="text-sm font-medium text-foreground">Custom section not found</p>
        <p className="mt-1 text-xs text-text-secondary">
          Select another section from the sidebar or create a new custom section.
        </p>
      </div>
    );
  }

  function toggleCollapse(id: string) {
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleDuplicateItem(item: CustomSectionItem) {
    if (!section) return;
    const newId = addCustomSectionItem(section.id);
    updateCustomSectionItem(
      section.id,
      newId,
      {
        title: item.title,
        subtitle: item.subtitle,
        dateRange: item.dateRange,
        description: item.description,
        highlights: [...item.highlights],
      },
      `dup-citem-${newId}`
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            {section.title.trim() || "Custom Section"}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            Rename this section anytime and add structured entries tailored to your background.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-error hover:bg-error/10 hover:text-error"
            onClick={() => setDeleteConfirmOpen(true)}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete section</span>
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => addCustomSectionItem(section.id)}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add item</span>
          </Button>
        </div>
      </div>

      {/* Rename Section */}
      <div className="rounded-lg border border-border bg-surface p-4">
        <FieldWrapper id={`custom-sec-title-${section.id}`} label="Section heading">
          <Input
            id={`custom-sec-title-${section.id}`}
            placeholder="e.g., Patents, Open Source, Teaching Experience"
            value={section.title}
            onChange={(event) => renameCustomSection(section.id, event.target.value)}
          />
        </FieldWrapper>
      </div>

      {section.items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface p-8 text-center">
          <FolderPlus className="h-7 w-7 text-text-secondary" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-foreground">No items in this section yet</p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => addCustomSectionItem(section.id)}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add first item</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {section.items.map((item, idx) => {
            const title = item.title.trim() || "Untitled Item";
            const subtitle = [item.subtitle.trim(), item.dateRange.trim()]
              .filter(Boolean)
              .join(" · ");

            return (
              <EntryCardShell
                key={item.id}
                title={title}
                subtitle={subtitle || "Click to edit details"}
                index={idx}
                total={section.items.length}
                collapsed={Boolean(collapsedIds[item.id])}
                onToggleCollapse={() => toggleCollapse(item.id)}
                onMoveUp={() => reorderCustomSectionItems(section.id, idx, idx - 1)}
                onMoveDown={() => reorderCustomSectionItems(section.id, idx, idx + 1)}
                onDuplicate={() => handleDuplicateItem(item)}
                onDelete={() => removeCustomSectionItem(section.id, item.id)}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldWrapper id={`citem-title-${item.id}`} label="Title">
                    <Input
                      id={`citem-title-${item.id}`}
                      placeholder="Entry title"
                      value={item.title}
                      onChange={(event) =>
                        updateCustomSectionItem(section.id, item.id, {
                          title: event.target.value,
                        })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper id={`citem-sub-${item.id}`} label="Subtitle / Organization">
                    <Input
                      id={`citem-sub-${item.id}`}
                      placeholder="Optional subtitle"
                      value={item.subtitle}
                      onChange={(event) =>
                        updateCustomSectionItem(section.id, item.id, {
                          subtitle: event.target.value,
                        })
                      }
                    />
                  </FieldWrapper>

                  <FieldWrapper
                    id={`citem-date-${item.id}`}
                    label="Date or timeframe (optional)"
                    className="sm:col-span-2"
                  >
                    <Input
                      id={`citem-date-${item.id}`}
                      placeholder="e.g., 2023 – 2024 or May 2024"
                      value={item.dateRange}
                      onChange={(event) =>
                        updateCustomSectionItem(section.id, item.id, {
                          dateRange: event.target.value,
                        })
                      }
                    />
                  </FieldWrapper>
                </div>

                <FieldWrapper id={`citem-desc-${item.id}`} label="Description (optional)">
                  <Textarea
                    id={`citem-desc-${item.id}`}
                    rows={2}
                    placeholder="Details or context..."
                    value={item.description}
                    onChange={(event) =>
                      updateCustomSectionItem(section.id, item.id, {
                        description: event.target.value,
                      })
                    }
                  />
                </FieldWrapper>

                <BulletListEditor
                  label="Bullet points (optional)"
                  items={item.highlights}
                  onChange={(highlights) =>
                    updateCustomSectionItem(
                      section.id,
                      item.id,
                      { highlights },
                      `citem-bullets-${item.id}`
                    )
                  }
                />
              </EntryCardShell>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={deleteConfirmOpen}
        title={`Delete "${section.title.trim() || "Custom Section"}"?`}
        description="This removes the custom section and all of its entries from your CV. You can still use Undo during this session."
        confirmLabel="Delete section"
        destructive
        onConfirm={() => {
          const name = section.title.trim() || "Custom Section";
          removeCustomSection(section.id);
          setDeleteConfirmOpen(false);
          toast.success(`Deleted "${name}".`);
        }}
        onCancel={() => setDeleteConfirmOpen(false)}
      />
    </div>
  );
}