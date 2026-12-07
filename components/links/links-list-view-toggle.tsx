"use client";

import type { LinksListViewMode } from "@/lib/links/links-list-view";
import { cn } from "@/lib/utils";

type LinksListViewToggleProps = {
  value: LinksListViewMode;
  onChange: (mode: LinksListViewMode) => void;
  className?: string;
};

function TableIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden
      className={className}
    >
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <path d="M3 10h18M9 10v9M15 10v9" />
    </svg>
  );
}

function GridIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden
      className={className}
    >
      <rect x="3" y="3" width="8" height="8" rx="1.5" />
      <rect x="13" y="3" width="8" height="8" rx="1.5" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" />
      <rect x="13" y="13" width="8" height="8" rx="1.5" />
    </svg>
  );
}

const buttonBase =
  "inline-flex h-10 flex-1 items-center justify-center gap-2 px-3 text-sm font-medium transition-colors focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:focus-visible:ring-zinc-100/15 sm:flex-none sm:min-w-[7.5rem]";

export function LinksListViewToggle({
  value,
  onChange,
  className,
}: LinksListViewToggleProps) {
  return (
    <div
      className={cn("w-full space-y-2 sm:w-auto", className)}
      role="radiogroup"
      aria-label="Modo de visualização da listagem"
    >
      <span className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
        Visualização
      </span>
      <div className="flex overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
        <button
          type="button"
          role="radio"
          aria-checked={value === "table"}
          onClick={() => onChange("table")}
          className={cn(
            buttonBase,
            value === "table"
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800",
          )}
        >
          <TableIcon className="h-4 w-4 shrink-0" />
          Tabela
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={value === "grid"}
          onClick={() => onChange("grid")}
          className={cn(
            buttonBase,
            "border-l border-zinc-200 dark:border-zinc-700",
            value === "grid"
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800",
          )}
        >
          <GridIcon className="h-4 w-4 shrink-0" />
          Cards
        </button>
      </div>
    </div>
  );
}
