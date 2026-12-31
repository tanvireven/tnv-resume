"use client";

import { Info, Plus, Wrench, X } from "lucide-react";
import { useState } from "react";
import { EntryCardShell, FieldWrapper } from "@/components/builder/editor/form-controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createEmptySkillGroup, createEmptySkillItem } from "@/features/cv/defaults/empty-cv";
import { useCVStore } from "@/features/cv/state/cv-store";
import type { SkillDisplayStyle, SkillProficiency } from "@/features/cv/types/cv";
import { cn } from "@/lib/utils";

const DISPLAY_STYLES: readonly { id: SkillDisplayStyle; label: string }[] = [
  { id: "categorized", label: "Categorized List" },
  { id: "tags", label: "Tags / Pills" },
  { id: "plain", label: "Plain Text" },
  { id: "proficiency", label: "With Proficiency" },
] as const;

const PROFICIENCY_OPTIONS: readonly { value: SkillProficiency | ""; label: string }[] = [
  { value: "", label: "No level" },
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
  { value: "expert", label: "Expert" },
] as const;

const QUICK_CATEGORIES = [
  "Technical Skills",
  "Tools & Technologies",
  "Soft Skills",
  "Languages & Frameworks",
] as const;

export function SkillsSection() {
  const skills = useCVStore((state) => state.document.skills);
  const displayStyle = useCVStore(
    (state) => state.document.customization.layout.skillDisplayStyle
  );
  const addEntry = useCVStore((state) => state.addEntry);
  const updateEntry = useCVStore((state) => state.updateEntry);
  const removeEntry = useCVStore((state) => state.removeEntry);
  const duplicateEntry = useCVStore((state) => state.duplicateEntry);
  const reorderEntries = useCVStore((state) => state.reorderEntries);
  const updateLayout = useCVStore((state) => state.updateLayout);

  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const [draftInputs, setDraftInputs] = useState<Record<string, string>>({});

  function toggleCollapse(id: string) {
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleAddGroup(category = "Technical Skills") {
    addEntry("skills", createEmptySkillGroup(category));
  }

  function handleAddSkillsToGroup(groupId: string) {
    const raw = (draftInputs[groupId] ?? "").trim();
    if (!raw) return;

    const group = skills.find((g) => g.id === groupId);
    if (!group) return;

    const parts = raw
      .split(",")
      .map((part) => part.trim())
      .filter((part) => part.length > 0);

    if (parts.length === 0) return;

    const existingLower = new Set(group.items.map((item) => item.name.toLowerCase()));
    const newItems = parts
      .filter((name) => !existingLower.has(name.toLowerCase()))
      .map((name) => createEmptySkillItem(name));

    if (newItems.length > 0) {
      updateEntry(
        "skills",
        groupId,
        { items: [...group.items, ...newItems].slice(0, 50) },
        `skill-items-${groupId}`
      );
    }

    setDraftInputs((prev) => ({ ...prev, [groupId]: "" }));
  }

  function handleUpdateSkillLevel(
    groupId: string,
    skillId: string,
    level: SkillProficiency | ""
  ) {
    const group = skills.find((g) => g.id === groupId);
    if (!group) return;

    updateEntry(
      "skills",
      groupId,
      {
        items: group.items.map((item) =>
          item.id === skillId
            ? { ...item, level: level === "" ? undefined : level }
            : item
        ),
      },
      `skill-level-${groupId}`
    );
  }

  function handleRemoveSkill(groupId: string, skillId: string) {
    const group = skills.find((g) => g.id === groupId);
    if (!group) return;

    updateEntry(
      "skills",
      groupId,
      { items: group.items.filter((item) => item.id !== skillId) },
      `skill-items-${groupId}`
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">Skills</h2>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            Group technical skills, frameworks, tools, and soft skills so recruiters can scan them
            at a glance.
          </p>
        </div>

        <Button type="button" variant="primary" size="sm" onClick={() => handleAddGroup()}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add skill group</span>
        </Button>
      </div>

      {/* Display Style Controls */}
      <div className="space-y-2.5 rounded-lg border border-border bg-surface p-4">
        <span className="text-xs font-semibold text-foreground">Document display style</span>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {DISPLAY_STYLES.map((styleOption) => (
            <button
              key={styleOption.id}
              type="button"
              aria-pressed={displayStyle === styleOption.id}
              onClick={() => updateLayout({ skillDisplayStyle: styleOption.id })}
              className={cn(
                "rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors",
                displayStyle === styleOption.id
                  ? "border-primary bg-accent-soft text-accent-soft-foreground"
                  : "border-border bg-background text-text-secondary hover:bg-surface-muted hover:text-foreground"
              )}
            >
              {styleOption.label}
            </button>
          ))}
        </div>
        <p className="flex items-start gap-1.5 text-[11px] text-text-secondary">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span>
            ATS-conscious templates render skills as clean text labels rather than decorative
            progress bars for stronger parser readability.
          </span>
        </p>
      </div>

      {skills.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface p-8 text-center">
          <Wrench className="h-7 w-7 text-text-secondary" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-foreground">No skill groups added yet</p>
          <p className="mt-1 max-w-sm text-xs text-text-secondary">
            Start with a preset category below or create your own custom grouping.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {QUICK_CATEGORIES.map((category) => (
              <Button
                key={category}
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => handleAddGroup(category)}
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                <span>{category}</span>
              </Button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          {skills.map((group, idx) => {
            const title = group.category.trim() || "Untitled Skill Group";
            const subtitle = `${group.items.length} ${group.items.length === 1 ? "skill" : "skills"}`;
            const draft = draftInputs[group.id] ?? "";

            return (
              <EntryCardShell
                key={group.id}
                title={title}
                subtitle={subtitle}
                index={idx}
                total={skills.length}
                collapsed={Boolean(collapsedIds[group.id])}
                onToggleCollapse={() => toggleCollapse(group.id)}
                onMoveUp={() => reorderEntries("skills", idx, idx - 1)}
                onMoveDown={() => reorderEntries("skills", idx, idx + 1)}
                onDuplicate={() => duplicateEntry("skills", group.id)}
                onDelete={() => removeEntry("skills", group.id)}
              >
                <FieldWrapper id={`skill-cat-${group.id}`} label="Category name">
                  <Input
                    id={`skill-cat-${group.id}`}
                    placeholder="e.g., Technical Skills, Frameworks, Soft Skills"
                    value={group.category}
                    onChange={(event) =>
                      updateEntry("skills", group.id, { category: event.target.value })
                    }
                  />
                </FieldWrapper>

                <FieldWrapper
                  id={`skill-add-${group.id}`}
                  label="Add skills"
                  hint="Press Enter or click Add. Separate multiple skills with commas."
                >
                  <div className="flex items-center gap-2">
                    <Input
                      id={`skill-add-${group.id}`}
                      placeholder="e.g., TypeScript, React, PostgreSQL"
                      value={draft}
                      onChange={(event) =>
                        setDraftInputs((prev) => ({ ...prev, [group.id]: event.target.value }))
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          handleAddSkillsToGroup(group.id);
                        }
                      }}
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => handleAddSkillsToGroup(group.id)}
                    >
                      Add
                    </Button>
                  </div>
                </FieldWrapper>

                {group.items.length === 0 ? (
                  <p className="rounded-md border border-dashed border-border px-3 py-2.5 text-xs text-text-secondary">
                    No skills in this group yet.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <div
                        key={item.id}
                        className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-xs text-foreground"
                      >
                        <span className="font-medium">{item.name}</span>

                        {displayStyle === "proficiency" ? (
                          <select
                            aria-label={`Proficiency for ${item.name}`}
                            value={item.level ?? ""}
                            onChange={(event) =>
                              handleUpdateSkillLevel(
                                group.id,
                                item.id,
                                event.target.value as SkillProficiency | ""
                              )
                            }
                            className="rounded border border-border bg-surface px-1 py-0.5 text-[11px] text-text-secondary"
                          >
                            {PROFICIENCY_OPTIONS.map((opt) => (
                              <option key={opt.label} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(group.id, item.id)}
                          aria-label={`Remove skill ${item.name}`}
                          className="rounded p-0.5 text-text-secondary hover:bg-surface-muted hover:text-error"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </EntryCardShell>
            );
          })}
        </div>
      )}
    </div>
  );
}