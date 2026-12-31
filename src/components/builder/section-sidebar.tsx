"use client";

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  FolderPlus,
  GripVertical,
  RotateCcw,
  SlidersHorizontal,
  User,
  X,
} from "lucide-react";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CORE_SECTION_METADATA } from "@/config/palettes";
import { useCVStore } from "@/features/cv/state/cv-store";
import type { CoreSectionKey, CVDocument, EditorSectionId, SectionKey } from "@/features/cv/types/cv";
import { cn } from "@/lib/utils";

const addCustomSectionFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Enter at least 2 characters.")
    .max(60, "Keep the section title under 60 characters."),
});

type AddCustomSectionFormValues = z.infer<typeof addCustomSectionFormSchema>;

function isCustomKey(key: SectionKey): key is `custom:${string}` {
  return key.startsWith("custom:");
}

function getSectionLabel(doc: CVDocument, key: SectionKey): string {
  if (isCustomKey(key)) {
    const id = key.slice("custom:".length);
    const custom = doc.customSections.find((item) => item.id === id);
    return custom?.title.trim() || "Custom Section";
  }
  return CORE_SECTION_METADATA[key as CoreSectionKey].shortLabel;
}

function getSectionCount(doc: CVDocument, key: SectionKey): number {
  if (isCustomKey(key)) {
    const id = key.slice("custom:".length);
    return doc.customSections.find((item) => item.id === id)?.items.length ?? 0;
  }
  switch (key) {
    case "summary":
      return doc.summary.trim().length > 0 ? 1 : 0;
    case "interests":
      return doc.interests.length;
    case "experience":
      return doc.experience.length;
    case "education":
      return doc.education.length;
    case "skills":
      return doc.skills.reduce((acc, g) => acc + g.items.length, 0);
    case "projects":
      return doc.projects.length;
    case "certifications":
      return doc.certifications.length;
    case "languages":
      return doc.languages.length;
    case "awards":
      return doc.awards.length;
    case "publications":
      return doc.publications.length;
    case "research":
      return doc.research.length;
    case "volunteer":
      return doc.volunteer.length;
    case "leadership":
      return doc.leadership.length;
    case "training":
      return doc.training.length;
    case "conferences":
      return doc.conferences.length;
    case "memberships":
      return doc.memberships.length;
    case "references":
      return doc.references.length;
  }
}

interface SortableSectionRowProps {
  sectionKey: SectionKey;
  label: string;
  count: number;
  index: number;
  total: number;
  isActive: boolean;
  isHidden: boolean;
  onSelect: () => void;
  onToggleVisibility: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

function SortableSectionRow({
  sectionKey,
  label,
  count,
  index,
  total,
  isActive,
  isHidden,
  onSelect,
  onToggleVisibility,
  onMoveUp,
  onMoveDown,
}: SortableSectionRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: sectionKey,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group flex items-center gap-0.5 rounded-md border px-1 py-1 transition-colors",
        isActive
          ? "border-primary/40 bg-accent-soft/70 text-foreground"
          : "border-transparent hover:bg-surface-muted",
        isHidden && "opacity-60",
        isDragging && "z-20 border-primary bg-surface shadow-md"
      )}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Drag to reorder ${label}`}
        className="flex h-6 w-6 shrink-0 cursor-grab items-center justify-center rounded text-text-secondary hover:text-foreground active:cursor-grabbing"
      >
        <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onSelect}
        aria-current={isActive ? "true" : undefined}
        className="flex min-w-0 flex-1 items-center justify-between gap-1 py-1 text-left text-xs font-medium"
      >
        <span className="truncate">{label}</span>
        {count > 0 ? (
          <span className="shrink-0 rounded-full bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-text-secondary">
            {count}
          </span>
        ) : null}
      </button>

      <div className="flex shrink-0 items-center">
        <button
          type="button"
          onClick={onMoveUp}
          disabled={index === 0}
          aria-label={`Move ${label} up`}
          title="Move section up"
          className="flex h-6 w-6 items-center justify-center rounded text-text-secondary hover:text-foreground disabled:opacity-30"
        >
          <ArrowUp className="h-3 w-3" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onMoveDown}
          disabled={index === total - 1}
          aria-label={`Move ${label} down`}
          title="Move section down"
          className="flex h-6 w-6 items-center justify-center rounded text-text-secondary hover:text-foreground disabled:opacity-30"
        >
          <ArrowDown className="h-3 w-3" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onToggleVisibility}
          aria-label={isHidden ? `Show ${label} in CV` : `Hide ${label} from CV`}
          title={isHidden ? "Show section" : "Hide section"}
          className="flex h-6 w-6 items-center justify-center rounded text-text-secondary hover:text-foreground"
        >
          {isHidden ? (
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}

export function SectionSidebar() {
  const dndId = useId();
  const document = useCVStore((state) => state.document);
  const activeSection = useCVStore((state) => state.activeSection);
  const isCustomizeOpen = useCVStore((state) => state.isCustomizeOpen);
  const setActiveSection = useCVStore((state) => state.setActiveSection);
  const setCustomizeOpen = useCVStore((state) => state.setCustomizeOpen);
  const reorderSections = useCVStore((state) => state.reorderSections);
  const moveSection = useCVStore((state) => state.moveSection);
  const toggleSectionVisibility = useCVStore((state) => state.toggleSectionVisibility);
  const addCustomSection = useCVStore((state) => state.addCustomSection);
  const resetSection = useCVStore((state) => state.resetSection);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm<AddCustomSectionFormValues>({
    resolver: zodResolver(addCustomSectionFormSchema),
    defaultValues: { title: "" },
  });

  function selectSection(section: EditorSectionId) {
    setActiveSection(section);
    setCustomizeOpen(false);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = document.sectionOrder.indexOf(active.id as SectionKey);
    const newIndex = document.sectionOrder.indexOf(over.id as SectionKey);
    if (oldIndex !== -1 && newIndex !== -1) {
      reorderSections(oldIndex, newIndex);
    }
  }

  function onSubmitCustomSection(values: AddCustomSectionFormValues) {
    addCustomSection(values.title);
    setCustomizeOpen(false);
    resetForm();
    setAddModalOpen(false);
    toast.success(`Added custom section "${values.title}".`);
  }

  const activeLabel =
    activeSection === "personal"
      ? "Personal Information"
      : getSectionLabel(document, activeSection);

  return (
    <aside
      aria-label="CV sections"
      className="flex h-full flex-col border-r border-border bg-surface"
    >
      <div className="border-b border-border px-3.5 py-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
          Sections
        </p>
        <p className="mt-0.5 text-[11px] text-text-secondary">
          Drag or use arrow buttons to reorder.
        </p>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto p-2">
        {/* Fixed Header Identity Section */}
        <button
          type="button"
          onClick={() => selectSection("personal")}
          aria-current={!isCustomizeOpen && activeSection === "personal" ? "true" : undefined}
          className={cn(
            "flex w-full items-center gap-2 rounded-md border px-2.5 py-2 text-left text-xs font-semibold transition-colors",
            !isCustomizeOpen && activeSection === "personal"
              ? "border-primary/40 bg-accent-soft/70 text-foreground"
              : "border-transparent text-foreground hover:bg-surface-muted"
          )}
        >
          <User className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span>Personal Info</span>
        </button>

        <div className="my-2 border-t border-border" />

        {/* Reorderable Sections */}
        <DndContext
          id={dndId}
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={document.sectionOrder}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-1">
              {document.sectionOrder.map((key, idx) => (
                <SortableSectionRow
                  key={key}
                  sectionKey={key}
                  label={getSectionLabel(document, key)}
                  count={getSectionCount(document, key)}
                  index={idx}
                  total={document.sectionOrder.length}
                  isActive={!isCustomizeOpen && activeSection === key}
                  isHidden={document.hiddenSections.includes(key)}
                  onSelect={() => selectSection(key)}
                  onToggleVisibility={() => toggleSectionVisibility(key)}
                  onMoveUp={() => moveSection(key, "up")}
                  onMoveDown={() => moveSection(key, "down")}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>

      {/* Footer Actions */}
      <div className="space-y-2 border-t border-border p-3">
        <Button
          type="button"
          variant={isCustomizeOpen ? "primary" : "secondary"}
          size="sm"
          className="hidden w-full lg:inline-flex"
          onClick={() => setCustomizeOpen(!isCustomizeOpen)}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isCustomizeOpen ? "Back to editor" : "Customize design"}</span>
        </Button>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="w-full"
          disabled={document.customSections.length >= 10}
          onClick={() => setAddModalOpen(true)}
        >
          <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add custom section</span>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-full text-text-secondary hover:text-error"
          onClick={() => setResetConfirmOpen(true)}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset current section</span>
        </Button>
      </div>

      {/* Add Custom Section Dialog */}
      {addModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-custom-section-title"
          onClick={() => setAddModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-xl border border-border bg-surface p-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="add-custom-section-title" className="text-base font-semibold text-foreground">
                Add Custom Section
              </h2>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close add custom section modal"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <form onSubmit={handleSubmit(onSubmitCustomSection)} className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="custom-section-title-input">Section title</Label>
                <Input
                  id="custom-section-title-input"
                  placeholder="e.g., Patents, Open Source, Teaching"
                  aria-invalid={Boolean(errors.title)}
                  {...register("title")}
                />
                {errors.title ? (
                  <p role="alert" className="text-xs font-medium text-error">
                    {errors.title.message}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setAddModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Create section
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={resetConfirmOpen}
        title={`Reset "${activeLabel}"?`}
        description="All entries inside this section will be cleared. You can restore them with Undo if needed."
        confirmLabel="Reset section"
        destructive
        onConfirm={() => {
          resetSection(activeSection);
          setResetConfirmOpen(false);
          toast.success(`Reset "${activeLabel}".`);
        }}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </aside>
  );
}