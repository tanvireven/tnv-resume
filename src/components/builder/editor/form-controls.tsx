"use client";

import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Copy,
  Plus,
  Trash2,
} from "lucide-react";
import type * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MonthYearDate } from "@/features/cv/types/cv";
import { cn } from "@/lib/utils";

const MONTHS = [
  { value: 1, label: "Jan" },
  { value: 2, label: "Feb" },
  { value: 3, label: "Mar" },
  { value: 4, label: "Apr" },
  { value: 5, label: "May" },
  { value: 6, label: "Jun" },
  { value: 7, label: "Jul" },
  { value: 8, label: "Aug" },
  { value: 9, label: "Sep" },
  { value: 10, label: "Oct" },
  { value: 11, label: "Nov" },
  { value: 12, label: "Dec" },
] as const;

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR + 10 - 1960 + 1 }, (_, idx) => CURRENT_YEAR + 10 - idx);

interface FieldWrapperProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function FieldWrapper({
  id,
  label,
  hint,
  error,
  required = false,
  className,
  children,
}: FieldWrapperProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} className="flex items-center gap-1">
        <span>{label}</span>
        {required ? <span className="text-error">*</span> : null}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-error">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-text-secondary">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

interface MonthYearPickerProps {
  idPrefix: string;
  label: string;
  value: MonthYearDate;
  disabled?: boolean;
  error?: string;
  onChange: (next: MonthYearDate) => void;
}

export function MonthYearPicker({
  idPrefix,
  label,
  value,
  disabled = false,
  error,
  onChange,
}: MonthYearPickerProps) {
  const selectClass =
    "h-9 w-full rounded-md border border-border bg-surface px-2.5 text-xs text-foreground shadow-2xs transition-colors focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <fieldset className="space-y-1.5">
      <legend className="text-xs font-medium text-foreground">{label}</legend>
      <div className="grid grid-cols-2 gap-2">
        <select
          id={`${idPrefix}-month`}
          aria-label={`${label} month`}
          disabled={disabled}
          value={value.month ?? ""}
          onChange={(event) => {
            const raw = event.target.value;
            onChange({
              ...value,
              month: raw === "" ? null : Number(raw),
            });
          }}
          className={cn(selectClass, error && "border-error")}
        >
          <option value="">Month</option>
          {MONTHS.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>

        <select
          id={`${idPrefix}-year`}
          aria-label={`${label} year`}
          disabled={disabled}
          value={value.year ?? ""}
          onChange={(event) => {
            const raw = event.target.value;
            onChange({
              ...value,
              year: raw === "" ? null : Number(raw),
            });
          }}
          className={cn(selectClass, error && "border-error")}
        >
          <option value="">Year</option>
          {YEARS.map((yr) => (
            <option key={yr} value={yr}>
              {yr}
            </option>
          ))}
        </select>
      </div>
      {error ? (
        <p role="alert" className="text-xs font-medium text-error">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

interface BulletListEditorProps {
  label: string;
  items: string[];
  placeholder?: string;
  addLabel?: string;
  onChange: (next: string[]) => void;
}

export function BulletListEditor({
  label,
  items,
  placeholder = "Quantify an achievement or key contribution...",
  addLabel = "Add bullet point",
  onChange,
}: BulletListEditorProps) {
  function handleUpdate(index: number, value: string) {
    const next = [...items];
    next[index] = value;
    onChange(next);
  }

  function handleAdd() {
    onChange([...items, ""]);
  }

  function handleRemove(index: number) {
    onChange(items.filter((_, idx) => idx !== index));
  }

  function handleMove(index: number, direction: "up" | "down") {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    if (moved === undefined) return;
    next.splice(target, 0, moved);
    onChange(next);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-foreground">{label}</span>
        <Button type="button" variant="ghost" size="sm" onClick={handleAdd}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{addLabel}</span>
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="rounded-md border border-dashed border-border px-3 py-2.5 text-xs text-text-secondary">
          No bullet points yet. Add concise, impact-oriented achievements.
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((bullet, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <span className="w-4 shrink-0 text-center text-xs text-text-secondary" aria-hidden="true">
                •
              </span>
              <Input
                value={bullet}
                aria-label={`${label} item ${idx + 1}`}
                placeholder={placeholder}
                onChange={(event) => handleUpdate(idx, event.target.value)}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                disabled={idx === 0}
                onClick={() => handleMove(idx, "up")}
                aria-label={`Move bullet ${idx + 1} up`}
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                disabled={idx === items.length - 1}
                onClick={() => handleMove(idx, "down")}
                aria-label={`Move bullet ${idx + 1} down`}
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0 text-text-secondary hover:text-error"
                onClick={() => handleRemove(idx)}
                aria-label={`Remove bullet ${idx + 1}`}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface EntryCardShellProps {
  title: string;
  subtitle?: string;
  index: number;
  total: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  children: React.ReactNode;
}

export function EntryCardShell({
  title,
  subtitle,
  index,
  total,
  collapsed,
  onToggleCollapse,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onDelete,
  children,
}: EntryCardShellProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-2xs">
      <div className="flex items-center justify-between gap-2 bg-surface-muted/60 px-3.5 py-2.5">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-expanded={!collapsed}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          {collapsed ? (
            <ChevronDown className="h-4 w-4 shrink-0 text-text-secondary" aria-hidden="true" />
          ) : (
            <ChevronUp className="h-4 w-4 shrink-0 text-text-secondary" aria-hidden="true" />
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{title}</p>
            {subtitle ? (
              <p className="truncate text-xs text-text-secondary">{subtitle}</p>
            ) : null}
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={index === 0}
            onClick={onMoveUp}
            aria-label={`Move ${title} up`}
            title="Move up"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={index === total - 1}
            onClick={onMoveDown}
            aria-label={`Move ${title} down`}
            title="Move down"
          >
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={onDuplicate}
            aria-label={`Duplicate ${title}`}
            title="Duplicate"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-text-secondary hover:text-error"
            onClick={onDelete}
            aria-label={`Remove ${title}`}
            title="Remove"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {!collapsed ? <div className="space-y-4 border-t border-border p-4">{children}</div> : null}
    </div>
  );
}