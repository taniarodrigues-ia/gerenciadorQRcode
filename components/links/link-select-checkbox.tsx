"use client";

import { useEffect, useId, useRef } from "react";
import { cn } from "@/lib/utils";

type LinkSelectCheckboxProps = {
  checked: boolean;
  onChange: () => void;
  label: string;
  className?: string;
  /** Oculta o texto visível, mantendo para leitores de tela. */
  srOnlyLabel?: boolean;
};

export function LinkSelectCheckbox({
  checked,
  onChange,
  label,
  className,
  srOnlyLabel = true,
}: LinkSelectCheckboxProps) {
  const inputId = useId();

  return (
    <div className={cn("flex items-center", className)}>
      <input
        id={inputId}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        onClick={(event) => event.stopPropagation()}
        className="h-4 w-4 shrink-0 rounded border-zinc-300 text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/15 dark:border-zinc-600 dark:bg-zinc-900 dark:focus-visible:ring-zinc-100/20"
        aria-label={label}
      />
      <label
        htmlFor={inputId}
        className={cn(
          "text-sm text-zinc-700 dark:text-zinc-300",
          srOnlyLabel && "sr-only",
        )}
      >
        {label}
      </label>
    </div>
  );
}

export function LinkSelectAllCheckbox({
  linkIds,
  checked,
  indeterminate,
  onToggleAll,
}: {
  linkIds: string[];
  checked: boolean;
  indeterminate: boolean;
  onToggleAll: (selected: boolean) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  if (linkIds.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center justify-center">
      <input
        ref={inputRef}
        id={inputId}
        type="checkbox"
        checked={checked}
        onChange={() => onToggleAll(!checked)}
        className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/15 dark:border-zinc-600 dark:bg-zinc-900"
        aria-label="Selecionar todos os links desta página"
      />
    </div>
  );
}
