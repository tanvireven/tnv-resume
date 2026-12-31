"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { FieldWrapper } from "@/components/builder/editor/form-controls";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Textarea } from "@/components/ui/textarea";
import { useCVStore } from "@/features/cv/state/cv-store";

const EXAMPLE_SUMMARY =
  "Detail-oriented software engineer with 4+ years of experience building maintainable web applications, relational database schemas, and accessible user interfaces. Experienced in translating operational requirements into tested TypeScript and SQL systems with clear documentation.";

export function SummarySection() {
  const summary = useCVStore((state) => state.document.summary);
  const updateSummary = useCVStore((state) => state.updateSummary);
  const [confirmReplaceOpen, setConfirmReplaceOpen] = useState(false);

  const trimmed = summary.trim();
  const wordCount = trimmed.length === 0 ? 0 : trimmed.split(/\s+/).length;
  const charCount = summary.length;

  function handleInsertExample() {
    if (trimmed.length > 0) {
      setConfirmReplaceOpen(true);
      return;
    }
    updateSummary(EXAMPLE_SUMMARY);
    toast.success("Sample summary inserted. Tailor it to match your background.");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Professional Summary
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            Optional 2–4 sentence overview highlighting your role, core strengths, and focus areas.
          </p>
        </div>

        <Button type="button" variant="secondary" size="sm" onClick={handleInsertExample}>
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Insert fictional example</span>
        </Button>
      </div>

      <FieldWrapper
        id="cv-summary"
        label="Summary"
        hint="Aim for 45–85 words for concise scannability on single-page resumes."
      >
        <Textarea
          id="cv-summary"
          rows={6}
          maxLength={4000}
          placeholder="Summarize your experience, technical or domain focus, and measurable contributions..."
          value={summary}
          onChange={(event) => updateSummary(event.target.value)}
        />
      </FieldWrapper>

      <div className="flex items-center justify-between text-xs text-text-secondary">
        <span>
          <strong className="font-medium text-foreground">{wordCount}</strong>{" "}
          {wordCount === 1 ? "word" : "words"}
        </span>
        <span>
          <strong className="font-medium text-foreground">{charCount}</strong> / 4,000 characters
        </span>
      </div>

      <ConfirmDialog
        open={confirmReplaceOpen}
        title="Replace existing summary?"
        description="Your current summary text will be replaced with the fictional example template. You can undo this change at any time."
        confirmLabel="Replace summary"
        onConfirm={() => {
          updateSummary(EXAMPLE_SUMMARY);
          setConfirmReplaceOpen(false);
          toast.success("Example summary inserted.");
        }}
        onCancel={() => setConfirmReplaceOpen(false)}
      />
    </div>
  );
}