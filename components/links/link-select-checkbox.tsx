"use client";

import { useEffect, useId, useRef } from "react";
import { Checkbox } from "@/components/ui/checkbox";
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
      <Checkbox
        id={inputId}
        checked={checked}
        onCheckedChange={() => onChange()}
        aria-label={label}
        onClick={(event) => event.stopPropagation()}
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
        className="size-4 rounded-[4px] border border-input text-primary focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
        aria-label="Selecionar todos os links desta página"
      />
    </div>
  );
}
