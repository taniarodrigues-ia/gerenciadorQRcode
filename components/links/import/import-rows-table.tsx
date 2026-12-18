"use client";

import { useRef } from "react";
import { ChevronDownIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { splitImportTags } from "@/lib/links/import/normalize";
import type {
  EvaluatedImportRow,
  ImportRow,
  ImportRowStatus,
} from "@/lib/links/import/types";
import { cn } from "@/lib/utils";

const STATUS_BADGE: Record<
  ImportRowStatus,
  { label: string; className: string }
> = {
  new: {
    label: "Novo",
    className:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  },
  update: {
    label: "Atualizar",
    className: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200",
  },
  conflict: {
    label: "Slug já existe",
    className:
      "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200",
  },
  error: {
    label: "Erro",
    className: "bg-destructive/10 text-destructive dark:bg-destructive/20",
  },
  ignored: {
    label: "Ignorado",
    className: "bg-muted text-muted-foreground",
  },
};

type ImportRowsTableProps = {
  rows: EvaluatedImportRow[];
  filter: ImportRowStatus | null;
  /** Ainda consultando slugs/tags no banco. */
  checking: boolean;
  onChange: (id: string, patch: Partial<ImportRow>) => void;
  onSlugCommit: (id: string, raw: string) => void;
};

export function ImportRowsTable({
  rows,
  filter,
  checking,
  onChange,
  onSlugCommit,
}: ImportRowsTableProps) {
  const visible = filter ? rows.filter((row) => row.status === filter) : rows;

  if (visible.length === 0) {
    return (
      <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
        Nenhuma linha nesta situação.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <table className="w-full min-w-[1100px] text-sm">
        <thead className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-medium">Situação</th>
            <th className="px-3 py-2 font-medium">Linha</th>
            <th className="px-3 py-2 font-medium">Título</th>
            <th className="px-3 py-2 font-medium">Slug</th>
            <th className="px-3 py-2 font-medium">Destino</th>
            <th className="px-3 py-2 font-medium">Tags</th>
            <th className="px-3 py-2 font-medium">Expira</th>
            <th className="px-3 py-2 font-medium">Ação</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((row) => (
            <ImportRowItem
              key={row.id}
              row={row}
              checking={checking}
              onChange={onChange}
              onSlugCommit={onSlugCommit}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

type ImportRowItemProps = {
  row: EvaluatedImportRow;
  checking: boolean;
  onChange: (id: string, patch: Partial<ImportRow>) => void;
  onSlugCommit: (id: string, raw: string) => void;
};

function ImportRowItem({
  row,
  checking,
  onChange,
  onSlugCommit,
}: ImportRowItemProps) {
  const slugRef = useRef<HTMLInputElement>(null);
  const badge = STATUS_BADGE[row.status];
  const ignored = row.status === "ignored";
  const showChecking = checking && row.status === "new";

  return (
    <tr
      className={cn(
        "border-b align-top last:border-0",
        ignored && "opacity-60",
      )}
    >
      <td className="px-3 py-2">
        <Badge
          className={cn(
            "whitespace-nowrap",
            showChecking ? STATUS_BADGE.ignored.className : badge.className,
          )}
        >
          {showChecking ? "Verificando…" : badge.label}
        </Badge>
      </td>
      <td className="px-3 py-2 tabular-nums text-muted-foreground">
        {row.line}
      </td>
      <td className="px-3 py-2">
        <Input
          aria-label={`Título da linha ${row.line}`}
          value={row.title}
          disabled={ignored}
          onChange={(event) => onChange(row.id, { title: event.target.value })}
          className="min-w-44"
        />
        {row.errors.length > 0 && !ignored ? (
          <ul className="mt-1 space-y-0.5 text-xs text-destructive">
            {row.errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        ) : null}
      </td>
      <td className="px-3 py-2">
        <Input
          ref={slugRef}
          key={row.slug}
          aria-label={`Slug da linha ${row.line}`}
          defaultValue={row.slug}
          disabled={ignored}
          onBlur={(event) => {
            if (event.target.value !== row.slug) {
              onSlugCommit(row.id, event.target.value);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          className="min-w-36 font-mono"
        />
        {row.originalSlug && row.originalSlug !== row.slug ? (
          <p className="mt-1 text-xs text-muted-foreground">
            Arquivo: {row.originalSlug}
          </p>
        ) : null}
      </td>
      <td className="px-3 py-2">
        <Input
          aria-label={`Destino da linha ${row.line}`}
          value={row.destination}
          disabled={ignored}
          onChange={(event) =>
            onChange(row.id, { destination: event.target.value })
          }
          className="min-w-52"
        />
        {row.status === "update" && row.existing ? (
          <p
            className="mt-1 max-w-64 truncate text-xs text-muted-foreground"
            title={row.existing.destinationUrl}
          >
            Hoje: {row.existing.destinationUrl}
          </p>
        ) : null}
      </td>
      <td className="px-3 py-2">
        <Input
          key={row.tags.join("|")}
          aria-label={`Tags da linha ${row.line}`}
          defaultValue={row.tags.join(", ")}
          placeholder={row.existing ? "Manter as atuais" : "Sem tags"}
          disabled={ignored}
          onBlur={(event) => {
            const tags = splitImportTags(event.target.value);
            if (tags.join("|") !== row.tags.join("|"))
              onChange(row.id, { tags });
          }}
          className="min-w-40"
        />
        {row.resolvedTags.length > 0 ? (
          <ul className="mt-1 flex flex-wrap gap-1">
            {row.resolvedTags.map((tag) => (
              <li key={tag.name}>
                <Badge
                  variant="outline"
                  className={cn(
                    "font-normal",
                    tag.isNew &&
                      "border-amber-400 text-amber-900 dark:text-amber-200",
                  )}
                >
                  {tag.name}
                  {tag.isNew ? " · nova" : ""}
                </Badge>
              </li>
            ))}
          </ul>
        ) : null}
      </td>
      <td className="px-3 py-2">
        <Input
          aria-label={`Expiração da linha ${row.line}`}
          value={row.expira}
          placeholder={row.existing ? "Manter a atual" : "dd/mm/aaaa hh:mm"}
          disabled={ignored}
          onChange={(event) => onChange(row.id, { expira: event.target.value })}
          className="min-w-40"
        />
      </td>
      <td className="px-3 py-2">
        <RowAction
          row={row}
          onChange={onChange}
          onRenameSlug={() =>
            // espera o menu fechar e devolver o foco ao botão
            window.setTimeout(() => slugRef.current?.focus(), 50)
          }
        />
      </td>
    </tr>
  );
}

function RowAction({
  row,
  onChange,
  onRenameSlug,
}: {
  row: EvaluatedImportRow;
  onChange: (id: string, patch: Partial<ImportRow>) => void;
  onRenameSlug: () => void;
}) {
  if (row.ignored) {
    return (
      <Button
        size="sm"
        variant="outline"
        onClick={() => onChange(row.id, { ignored: false })}
      >
        Incluir de novo
      </Button>
    );
  }

  if (row.existing) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              size="sm"
              variant={row.updateConfirmed ? "outline" : "default"}
              className="gap-1 whitespace-nowrap"
            >
              {row.updateConfirmed ? "Atualizando" : "Escolher"}
              <ChevronDownIcon className="size-3.5" />
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuItem
            onClick={() => onChange(row.id, { updateConfirmed: true })}
          >
            Atualizar o link existente
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              onChange(row.id, { updateConfirmed: false });
              onRenameSlug();
            }}
          >
            Trocar o slug
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onChange(row.id, { ignored: true })}>
            Ignorar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Button
      size="sm"
      variant="ghost"
      onClick={() => onChange(row.id, { ignored: true })}
    >
      Ignorar
    </Button>
  );
}
