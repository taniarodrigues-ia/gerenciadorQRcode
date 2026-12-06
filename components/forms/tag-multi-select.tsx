"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { FieldCallout } from "@/components/ui/field-callout";
import { Label } from "@/components/ui/label";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

export type TagOption = {
  id: string;
  name: string;
};

type TagMultiSelectProps = {
  tags: TagOption[];
  error?: string;
  defaultSelectedIds?: string[];
  value?: string[];
  onValueChange?: (ids: string[]) => void;
  label?: string;
  placeholder?: string;
  showToasts?: boolean;
  withFormFields?: boolean;
  showSelectedChips?: boolean;
  className?: string;
};

function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.25a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function TagMultiSelect({
  tags,
  error,
  defaultSelectedIds = [],
  value,
  onValueChange,
  label = "Tags (opcional)",
  placeholder = "Selecionar tags",
  showToasts = true,
  withFormFields = true,
  showSelectedChips = true,
  className,
}: TagMultiSelectProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const isControlled = value !== undefined;
  const [uncontrolledIds, setUncontrolledIds] =
    useState<string[]>(defaultSelectedIds);
  const selectedIds = isControlled ? value : uncontrolledIds;

  function updateSelectedIds(
    next: string[] | ((current: string[]) => string[]),
  ) {
    const resolved = typeof next === "function" ? next(selectedIds) : next;
    if (isControlled) {
      onValueChange?.(resolved);
    } else {
      setUncontrolledIds(resolved);
    }
  }

  const sortedTags = useMemo(
    () => tags.toSorted((a, b) => a.name.localeCompare(b.name, "pt-BR")),
    [tags],
  );

  const filteredTags = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return sortedTags.filter((tag) =>
      normalizedQuery.length === 0
        ? true
        : tag.name.toLowerCase().includes(normalizedQuery),
    );
  }, [query, sortedTags]);

  const selectedTags = useMemo(
    () =>
      selectedIds
        .map((id) => tags.find((tag) => tag.id === id))
        .filter((tag): tag is TagOption => Boolean(tag))
        .toSorted((a, b) => a.name.localeCompare(b.name, "pt-BR")),
    [selectedIds, tags],
  );

  const triggerLabel =
    selectedTags.length === 0
      ? placeholder
      : selectedTags.map((tag) => tag.name).join(", ");

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open]);

  function toggleTag(id: string) {
    const tag = tags.find((item) => item.id === id);
    updateSelectedIds((current) => {
      const isSelected = current.includes(id);
      if (isSelected) {
        if (showToasts) {
          toast.info(`Tag "${tag?.name ?? "Tag"}" removida.`);
        }
        return current.filter((item) => item !== id);
      }
      if (showToasts) {
        toast.info(`Tag "${tag?.name ?? "Tag"}" adicionada.`);
      }
      return [...current, id];
    });
  }

  function removeTag(id: string) {
    const tag = tags.find((item) => item.id === id);
    updateSelectedIds((current) => current.filter((item) => item !== id));
    if (showToasts) {
      toast.info(`Tag "${tag?.name ?? "Tag"}" removida.`);
    }
  }

  return (
    <div className={cn("space-y-2", className)} ref={rootRef}>
      <Label id={`${listId}-label`}>{label}</Label>

      {withFormFields
        ? selectedTags.map((tag) => (
            <input key={tag.id} type="hidden" name="tagIds" value={tag.id} />
          ))
        : null}

      {showSelectedChips && selectedTags.length > 0 ? (
        <ul className="flex flex-wrap gap-2" aria-label="Tags selecionadas">
          {selectedTags.map((tag) => (
            <li key={tag.id}>
              <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-sm text-zinc-800 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100">
                {tag.name}
                <button
                  type="button"
                  className="rounded-full px-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50"
                  onClick={() => removeTag(tag.id)}
                  aria-label={`Remover tag ${tag.name}`}
                >
                  ×
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="relative">
        <button
          type="button"
          id={`${listId}-trigger`}
          aria-labelledby={`${listId}-label ${listId}-trigger`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${listId}-error` : undefined}
          onClick={() => setOpen((current) => !current)}
          className={cn(
            "flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-left text-sm text-zinc-900 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:border-zinc-600 dark:bg-zinc-900 dark:focus-visible:ring-zinc-100/15",
            error && "border-red-400 focus-visible:ring-red-200",
          )}
        >
          <span
            className={cn(
              "truncate",
              selectedTags.length === 0
                ? "text-zinc-400 dark:text-zinc-500"
                : "text-zinc-900 dark:text-zinc-100",
            )}
          >
            {triggerLabel}
          </span>
          <ChevronDownIcon
            className={cn(
              "h-5 w-5 shrink-0 text-zinc-500 transition-transform",
              open && "rotate-180",
            )}
          />
        </button>

        {open ? (
          <div className="absolute z-10 mt-1 w-full rounded-lg border border-zinc-200 bg-white shadow-lg dark:border-zinc-700 dark:bg-zinc-900">
            <div className="border-b border-zinc-100 p-2 dark:border-zinc-800">
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Pesquisar tags…"
                autoComplete="off"
                className="flex h-9 w-full rounded-md border border-zinc-200 bg-zinc-50 px-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus-visible:ring-zinc-100/15"
              />
            </div>

            <ul
              id={listId}
              role="listbox"
              aria-multiselectable="true"
              className="max-h-48 overflow-y-auto py-1"
            >
              {filteredTags.length > 0 ? (
                filteredTags.map((tag) => {
                  const checked = selectedIds.includes(tag.id);
                  return (
                    <li key={tag.id} role="option" aria-selected={checked}>
                      <label className="flex cursor-pointer items-center gap-2.5 px-3 py-2 text-sm text-zinc-800 hover:bg-zinc-50 dark:text-zinc-200 dark:hover:bg-zinc-800">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleTag(tag.id)}
                          className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900/20"
                        />
                        {tag.name}
                      </label>
                    </li>
                  );
                })
              ) : (
                <li className="px-3 py-2 text-sm text-zinc-500">
                  Nenhuma tag encontrada.
                </li>
              )}
            </ul>
          </div>
        ) : null}
      </div>

      {error ? (
        <FieldCallout
          id={`${listId}-error`}
          message={error}
          className="max-w-md"
        />
      ) : null}
    </div>
  );
}
