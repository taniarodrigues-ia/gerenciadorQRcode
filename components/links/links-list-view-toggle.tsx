"use client";

import type { LinksListViewMode } from "@/lib/links/links-list-view";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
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

export function LinksListViewToggle({
  value,
  onChange,
  className,
}: LinksListViewToggleProps) {
  return (
    <div className={cn("flex w-auto flex-col items-end gap-2", className)}>
      <Label className="text-foreground">Visualização</Label>
      <ToggleGroup
        value={[value]}
        onValueChange={(next) => {
          const picked = next[0];
          if (picked === "table" || picked === "grid") {
            onChange(picked);
          }
        }}
        spacing={0}
        variant="outline"
        className="w-auto shrink-0 border border-border bg-muted/40 p-0.5"
        aria-label="Modo de visualização da listagem"
      >
        <ToggleGroupItem
          value="table"
          className="h-9 min-w-[6.75rem] gap-2 data-pressed:bg-primary data-pressed:text-primary-foreground"
        >
          <TableIcon className="h-4 w-4 shrink-0" />
          Tabela
        </ToggleGroupItem>
        <ToggleGroupItem
          value="grid"
          className="h-9 min-w-[6.75rem] gap-2 data-pressed:bg-primary data-pressed:text-primary-foreground"
        >
          <GridIcon className="h-4 w-4 shrink-0" />
          Cards
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
