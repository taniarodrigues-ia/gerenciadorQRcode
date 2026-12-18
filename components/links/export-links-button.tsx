"use client";

import { useId, useState } from "react";
import {
  DownloadIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  Loader2Icon,
} from "lucide-react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import {
  LINKS_EXPORT_COLUMNS,
  LINKS_EXPORT_FORMAT_LABELS,
  LINKS_EXPORT_MAX_ROWS,
  type LinksExportColumnId,
  type LinksExportFormat,
} from "@/lib/links/export-columns";
import { toast } from "@/lib/toast";

const ALL_COLUMNS = LINKS_EXPORT_COLUMNS.map((column) => column.id);
const numberFormat = new Intl.NumberFormat("pt-BR");

type ExportLinksButtonProps = {
  /** Busca e tags já aplicadas na lista (as mesmas da URL). */
  searchQuery: string;
  tagFilterIds: string[];
  tags: { id: string; name: string }[];
  totalCount: number;
};

function buildExportUrl(options: {
  format: LinksExportFormat;
  columns: LinksExportColumnId[];
  searchQuery: string;
  tagFilterIds: string[];
}): string {
  const params = new URLSearchParams({ formato: options.format });
  for (const column of options.columns) params.append("coluna", column);
  if (options.searchQuery) params.set("q", options.searchQuery);
  for (const tagId of options.tagFilterIds) params.append("tag", tagId);
  params.set("fuso", Intl.DateTimeFormat().resolvedOptions().timeZone);
  return `/api/links/export?${params.toString()}`;
}

function fileNameFromResponse(response: Response, fallback: string): string {
  const header = response.headers.get("Content-Disposition") ?? "";
  return /filename="([^"]+)"/.exec(header)?.[1] ?? fallback;
}

function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

function describeFilters(
  searchQuery: string,
  tagFilterIds: string[],
  tags: { id: string; name: string }[],
): string {
  const parts: string[] = [];
  if (searchQuery) parts.push(`busca “${searchQuery}”`);
  if (tagFilterIds.length > 0) {
    const names = tagFilterIds
      .map((id) => tags.find((tag) => tag.id === id)?.name)
      .filter(Boolean);
    parts.push(
      `${names.length === 1 ? "tag" : "tags"} ${names.join(", ") || "selecionadas"}`,
    );
  }
  return parts.length > 0 ? `com o filtro atual (${parts.join(" e ")})` : "";
}

export function ExportLinksButton({
  searchQuery,
  tagFilterIds,
  tags,
  totalCount,
}: ExportLinksButtonProps) {
  const [format, setFormat] = useState<LinksExportFormat | null>(null);
  const [columns, setColumns] = useState<LinksExportColumnId[]>(ALL_COLUMNS);
  const [exporting, setExporting] = useState(false);
  const idPrefix = useId();

  const allSelected = columns.length === ALL_COLUMNS.length;
  const tooMany = totalCount > LINKS_EXPORT_MAX_ROWS;
  const filterText = describeFilters(searchQuery, tagFilterIds, tags);
  const countText =
    totalCount === 1 ? "1 link" : `${numberFormat.format(totalCount)} links`;

  function toggleColumn(id: LinksExportColumnId) {
    setColumns((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : ALL_COLUMNS.filter((item) => item === id || current.includes(item)),
    );
  }

  async function handleExport() {
    if (!format || columns.length === 0) return;
    setExporting(true);
    try {
      const response = await fetch(
        buildExportUrl({ format, columns, searchQuery, tagFilterIds }),
      );
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        throw new Error(body?.error?.message ?? "Não foi possível exportar.");
      }
      const blob = await response.blob();
      saveBlob(blob, fileNameFromResponse(response, `links-qr.${format}`));
      const exported = Number(response.headers.get("X-Export-Count") ?? "0");
      toast.success(
        exported === 1
          ? "1 link exportado."
          : `${numberFormat.format(exported)} links exportados.`,
      );
      setFormat(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Não foi possível exportar.",
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      <div className="flex w-auto flex-col items-end gap-2">
        <Label className="text-foreground">Exportar</Label>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="outline"
                className="h-10 gap-2"
                disabled={totalCount === 0}
                title={
                  totalCount === 0 ? "Nenhum link para exportar" : undefined
                }
              >
                <DownloadIcon className="size-4" />
                Exportar
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem onClick={() => setFormat("xlsx")}>
              <FileSpreadsheetIcon />
              {LINKS_EXPORT_FORMAT_LABELS.xlsx}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setFormat("csv")}>
              <FileTextIcon />
              {LINKS_EXPORT_FORMAT_LABELS.csv}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog
        open={format !== null}
        onOpenChange={(open) => {
          if (!open && !exporting) setFormat(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              Exportar em {format ? LINKS_EXPORT_FORMAT_LABELS[format] : ""}
            </DialogTitle>
            <DialogDescription>
              Serão exportados {countText} {filterText}. Escolha as colunas do
              arquivo.
            </DialogDescription>
          </DialogHeader>

          <fieldset className="space-y-3">
            <legend className="sr-only">Colunas do arquivo</legend>
            <div className="flex items-center justify-between border-b pb-2">
              <span className="text-sm font-medium">
                {columns.length} de {ALL_COLUMNS.length} colunas
              </span>
              <Button
                type="button"
                variant="link"
                size="sm"
                className="h-auto px-0"
                onClick={() => setColumns(allSelected ? [] : ALL_COLUMNS)}
              >
                {allSelected ? "Desmarcar todas" : "Marcar todas"}
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              {LINKS_EXPORT_COLUMNS.map((column) => {
                const inputId = `${idPrefix}-${column.id}`;
                return (
                  <div key={column.id} className="flex items-center gap-2">
                    <Checkbox
                      id={inputId}
                      checked={columns.includes(column.id)}
                      onCheckedChange={() => toggleColumn(column.id)}
                    />
                    <label htmlFor={inputId} className="cursor-pointer text-sm">
                      {column.label}
                    </label>
                  </div>
                );
              })}
            </div>
          </fieldset>

          {tooMany ? (
            <p className="text-sm text-destructive" role="alert">
              O máximo por arquivo é{" "}
              {numberFormat.format(LINKS_EXPORT_MAX_ROWS)} links. Refine a busca
              ou o filtro de tag.
            </p>
          ) : null}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setFormat(null)}
              disabled={exporting}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleExport}
              disabled={exporting || columns.length === 0 || tooMany}
            >
              {exporting ? (
                <Loader2Icon className="size-4 animate-spin" />
              ) : (
                <DownloadIcon className="size-4" />
              )}
              {exporting ? "Exportando…" : "Exportar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
