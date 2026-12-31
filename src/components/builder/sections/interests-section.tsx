"use client";

import { Heart, Plus, X } from "lucide-react";
import { useState } from "react";
import { FieldWrapper } from "@/components/builder/editor/form-controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCVStore } from "@/features/cv/state/cv-store";

export function InterestsSection() {
  const interests = useCVStore((state) => state.document.interests);
  const setInterests = useCVStore((state) => state.setInterests);
  const setSectionVisible = useCVStore((state) => state.setSectionVisible);

  const [draft, setDraft] = useState("");

  function handleAddInterest() {
    const parts = draft
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    if (parts.length === 0) return;

    const existing = new Set(interests.map((item) => item.toLowerCase()));
    const next = [...interests];
    for (const part of parts) {
      if (!existing.has(part.toLowerCase())) {
        existing.add(part.toLowerCase());
        next.push(part);
      }
    }

    setInterests(next.slice(0, 30));
    setSectionVisible("interests", true);
    setDraft("");
  }

  function handleRemoveInterest(target: string) {
    setInterests(interests.filter((item) => item !== target));
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-foreground">Interests</h2>
        <p className="mt-1 text-xs leading-relaxed text-text-secondary">
          Optional concise list of technical, academic, or personal areas of interest.
        </p>
      </div>

      <FieldWrapper
        id="interests-input"
        label="Add interests"
        hint="Press Enter or click Add. Separate multiple interests with commas."
      >
        <div className="flex items-center gap-2">
          <Input
            id="interests-input"
            placeholder="e.g., Open-Source Tooling, Systems Design, Technical Writing"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                handleAddInterest();
              }
            }}
          />
          <Button type="button" variant="primary" size="sm" onClick={handleAddInterest}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add</span>
          </Button>
        </div>
      </FieldWrapper>

      {interests.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface p-8 text-center">
          <Heart className="h-7 w-7 text-text-secondary" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-foreground">No interests added yet</p>
          <p className="mt-1 max-w-sm text-xs text-text-secondary">
            Keep entries specific and relevant—3 to 5 concise items work best.
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2 rounded-lg border border-border bg-surface p-4">
          {interests.map((interest) => (
            <span
              key={interest}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground"
            >
              <span>{interest}</span>
              <button
                type="button"
                onClick={() => handleRemoveInterest(interest)}
                aria-label={`Remove interest ${interest}`}
                className="rounded-full p-0.5 text-text-secondary hover:bg-surface-muted hover:text-error"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}