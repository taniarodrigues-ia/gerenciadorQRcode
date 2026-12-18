"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2Icon } from "lucide-react";
import { lookupImportData } from "@/app/actions/import-links-lookup";
import { importLinks } from "@/app/actions/import-links";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ImportRowsTable } from "@/components/links/import/import-rows-table";
import type { ImportSummaryResult } from "@/components/links/import/import-result";
import {
  clearImportDraft,
  saveImportDraft,
} from "@/lib/links/import/draft-storage";
import {
  collectNewTags,
  evaluateImportRows,
} from "@/lib/links/import/evaluate-rows";
import { buildImportPayload } from "@/lib/links/import/import-payload";
import { normalizeImportSlug } from "@/lib/links/import/normalize";
import type {
  ImportDraft,
  ImportLookup,
  ImportRow,
  ImportRowStatus,
} from "@/lib/links/import/types";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

const SAVE_BATCH = 200;

export const STATUS_LABELS: Record<ImportRowStatus, string> = {
  new: "Novos",
  update: "Atualizar",
  conflict: "Slug já existe",
  error: "Com erro",
  ignored: "Ignorados",
};

const STATUS_ORDER: ImportRowStatus[] = [
  "new",
  "update",
  "conflict",
  "error",
  "ignored",
];

type ImportEditorProps = {
  initialDraft: ImportDraft;
  onImported: (result: ImportSummaryResult) => void;
};

export function ImportEditor({ initialDraft, onImported }: ImportEditorProps) {
  const router = useRouter();
  const [draft, setDraft] = useState(initialDraft);
  const [lookup, setLookup] = useState<ImportLookup | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [filter, setFilter] = useState<ImportRowStatus | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [progress, setProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);

  // Consulta só ao abrir o arquivo; slugs editados consultam em commitSlug.
  const initialSlugsRef = useRef(initialDraft.rows.map((row) => row.slug));

  useEffect(() => {
    let alive = true;
    lookupImportData(initialSlugsRef.current).then((result) => {
      if (!alive) return;
      if (result.ok) setLookup(result.lookup);
      else setLookupError(result.message);
    });
    return () => {
      alive = false;
    };
  }, []);

  const evaluated = useMemo(
    () =>
      evaluateImportRows(draft.rows, lookup, draft.tagDecisions, new Date()),
    [draft.rows, draft.tagDecisions, lookup],
  );
  const newTags = useMemo(
    () => (lookup ? collectNewTags(draft.rows, lookup) : []),
    [draft.rows, lookup],
  );
  const counts = useMemo(() => {
    const result: Record<ImportRowStatus, number> = {
      new: 0,
      update: 0,
      conflict: 0,
      error: 0,
      ignored: 0,
    };
    for (const row of evaluated) result[row.status] += 1;
    return result;
  }, [evaluated]);

  const toImport = counts.new + counts.update;
  const skipped = counts.conflict + counts.error;
  const importing = progress !== null;

  function commit(next: ImportDraft) {
    setDraft(next);
    saveImportDraft(next);
  }

  function updateRow(id: string, patch: Partial<ImportRow>) {
    commit({
      ...draft,
      rows: draft.rows.map((row) =>
        row.id === id ? { ...row, ...patch } : row,
      ),
    });
  }

  function confirmAllUpdates() {
    if (!lookup) return;
    commit({
      ...draft,
      rows: draft.rows.map((row) =>
        !row.ignored && row.slug in lookup.existingBySlug
          ? { ...row, updateConfirmed: true }
          : row,
      ),
    });
  }

  function commitSlug(id: string, raw: string) {
    const slug = normalizeImportSlug(raw);
    updateRow(id, { slug, updateConfirmed: false });
    if (!slug || !lookup || slug in lookup.existingBySlug) return;
    lookupImportData([slug]).then((result) => {
      if (!result.ok) return;
      setLookup((current) =>
        current
          ? {
              tags: result.lookup.tags,
              existingBySlug: {
                ...current.existingBySlug,
                ...result.lookup.existingBySlug,
              },
            }
          : result.lookup,
      );
    });
  }

  function cancel() {
    clearImportDraft();
    router.push("/links");
  }

  async function runImport() {
    setConfirmOpen(false);
    const payload = buildImportPayload(evaluated);
    if (payload.rows.length === 0) return;

    const summary: ImportSummaryResult = {
      created: 0,
      updated: 0,
      ignored: counts.ignored + skipped,
      failed: [],
    };
    setProgress({ done: 0, total: payload.rows.length });

    for (let start = 0; start < payload.rows.length; start += SAVE_BATCH) {
      const rows = payload.rows.slice(start, start + SAVE_BATCH);
      const result = await importLinks({
        createTags: payload.createTags,
        rows,
      });
      if (result.status === "error") {
        summary.failed.push(
          ...rows.map((row) => ({ line: row.line, message: result.message })),
        );
      } else {
        summary.created += result.created;
        summary.updated += result.updated;
        summary.failed.push(...result.failed);
      }
      setProgress({ done: start + rows.length, total: payload.rows.length });
    }

    setProgress(null);
    summary.failed.sort((a, b) => a.line - b.line);
    if (summary.created + summary.updated === 0 && summary.failed.length > 0) {
      toast.error("Nenhum link foi gravado. Veja os erros abaixo.");
    } else {
      toast.success(
        `${summary.created} criados e ${summary.updated} atualizados.`,
      );
    }
    onImported(summary);
    clearImportDraft();
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <section className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0">
          <p className="truncate font-medium" title={draft.fileName}>
            {draft.fileName}
          </p>
          <p className="text-sm text-muted-foreground">
            {draft.rows.length} {draft.rows.length === 1 ? "linha" : "linhas"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={cancel} disabled={importing}>
            Cancelar
          </Button>
          <Button
            onClick={() =>
              skipped > 0 ? setConfirmOpen(true) : void runImport()
            }
            disabled={!lookup || toImport === 0 || importing}
          >
            {importing ? <Loader2Icon className="size-4 animate-spin" /> : null}
            {progress
              ? `Importando… ${progress.done}/${progress.total}`
              : `Importar ${toImport} ${toImport === 1 ? "link" : "links"}`}
          </Button>
        </div>
      </section>

      {lookupError ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {lookupError}
        </p>
      ) : null}

      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Filtrar linhas"
      >
        {STATUS_ORDER.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(filter === status ? null : status)}
            aria-pressed={filter === status}
            disabled={!lookup}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition-colors disabled:opacity-60",
              filter === status
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card hover:bg-muted",
            )}
          >
            {STATUS_LABELS[status]}{" "}
            <span className="tabular-nums">
              {lookup ? counts[status] : "…"}
            </span>
          </button>
        ))}
        {lookup && counts.conflict > 0 ? (
          <Button size="sm" variant="outline" onClick={confirmAllUpdates}>
            Atualizar todos os existentes ({counts.conflict})
          </Button>
        ) : null}
        {!lookup && !lookupError ? (
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Loader2Icon className="size-3.5 animate-spin" />
            Verificando links e tags existentes…
          </span>
        ) : null}
      </div>

      {newTags.length > 0 ? (
        <section className="rounded-xl border bg-card p-4">
          <h2 className="text-sm font-semibold">Tags que ainda não existem</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Marcadas serão cadastradas ao importar. Desmarque para retirar a tag
            dessas linhas.
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            {newTags.map((tag) => {
              const checked = draft.tagDecisions[tag.key] !== false;
              const inputId = `nova-tag-${tag.key}`;
              return (
                <li key={tag.key} className="flex items-center gap-2">
                  <Checkbox
                    id={inputId}
                    checked={checked}
                    onCheckedChange={(value) =>
                      commit({
                        ...draft,
                        tagDecisions: {
                          ...draft.tagDecisions,
                          [tag.key]: value === true,
                        },
                      })
                    }
                  />
                  <label htmlFor={inputId} className="cursor-pointer text-sm">
                    Cadastrar <span className="font-medium">{tag.name}</span>{" "}
                    <span className="text-muted-foreground">
                      (usada em {tag.rowCount}{" "}
                      {tag.rowCount === 1 ? "linha" : "linhas"})
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <ImportRowsTable
        rows={evaluated}
        filter={filter}
        checking={!lookup}
        onChange={updateRow}
        onSlugCommit={commitSlug}
      />

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Algumas linhas não serão importadas</DialogTitle>
            <DialogDescription>
              {[
                counts.conflict > 0
                  ? `${counts.conflict} ${counts.conflict === 1 ? "linha" : "linhas"} com slug já existente sem escolha`
                  : null,
                counts.error > 0 ? `${counts.error} com erro` : null,
              ]
                .filter(Boolean)
                .join(" e ")}{" "}
              {skipped === 1 ? "não será importada" : "não serão importadas"}.
              Os outros {toImport}{" "}
              {toImport === 1 ? "link será gravado" : "links serão gravados"}.
              Continuar?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Revisar
            </Button>
            <Button onClick={() => void runImport()}>
              Importar {toImport}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
