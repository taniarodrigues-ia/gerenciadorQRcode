import writeXlsxFile, { type Row } from "write-excel-file/node";
import {
  LINKS_EXPORT_COLUMNS,
  type LinksExportColumnId,
} from "@/lib/links/export-columns";
import { getLinkExpirationStatus } from "@/lib/links/link-status";
import type { LinkListItem } from "@/lib/links/list-links";

export const DEFAULT_EXPORT_TIME_ZONE = "America/Sao_Paulo";

/** Aceita só fusos que o Intl conhece; senão usa o de Brasília. */
export function resolveExportTimeZone(raw: string | null): string {
  if (!raw) return DEFAULT_EXPORT_TIME_ZONE;
  try {
    new Intl.DateTimeFormat("pt-BR", { timeZone: raw });
    return raw;
  } catch {
    return DEFAULT_EXPORT_TIME_ZONE;
  }
}

type ExportContext = {
  shortLinkPrefix: string;
  timeZone: string;
  now: number;
};

type CellValue = string | Date | null;

/** Data e hora "de parede" no fuso escolhido, como partes numéricas. */
function wallClockParts(iso: string, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
  };
}

function formatDateTime(iso: string, timeZone: string): string {
  const { year, month, day, hour, minute } = wallClockParts(iso, timeZone);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(day)}/${pad(month)}/${year} ${pad(hour)}:${pad(minute)}`;
}

/**
 * O Excel guarda datas sem fuso: passamos a hora "de parede" do fuso
 * escolhido como se fosse UTC, para a planilha mostrar a mesma hora da tela.
 */
function toExcelDate(iso: string, timeZone: string): Date {
  const { year, month, day, hour, minute } = wallClockParts(iso, timeZone);
  return new Date(Date.UTC(year, month - 1, day, hour, minute));
}

function statusLabel(link: LinkListItem, now: number): string {
  return getLinkExpirationStatus(link.expiresAt, now) === "expired"
    ? "Expirado"
    : "Ativo";
}

function cellValue(
  link: LinkListItem,
  column: LinksExportColumnId,
  context: ExportContext,
  asExcelDate: boolean,
): CellValue {
  switch (column) {
    case "titulo":
      return link.title ?? "";
    case "slug":
      return link.slug;
    case "link_curto":
      return `${context.shortLinkPrefix}${link.slug}`;
    case "destino":
      return link.destinationUrl;
    case "tags":
      return link.tags.map((tag) => tag.name).join(", ");
    case "status":
      return statusLabel(link, context.now);
    case "expira_em":
      if (!link.expiresAt) return "Sem expiração";
      return asExcelDate
        ? toExcelDate(link.expiresAt, context.timeZone)
        : formatDateTime(link.expiresAt, context.timeZone);
    case "criado_em":
      return asExcelDate
        ? toExcelDate(link.createdAt, context.timeZone)
        : formatDateTime(link.createdAt, context.timeZone);
  }
}

function columnLabel(column: LinksExportColumnId): string {
  return LINKS_EXPORT_COLUMNS.find((item) => item.id === column)!.label;
}

const CSV_DELIMITER = ";";

/**
 * Texto que começa com = + - @ (ou tab/CR) vira fórmula no Excel: um
 * apóstrofo na frente impede isso (proteção contra "CSV injection").
 */
function neutralizeFormula(value: string): string {
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
}

function escapeCsvField(value: string): string {
  const safe = neutralizeFormula(value);
  return /[";\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

/** CSV com ";" (padrão do Excel em português) e BOM para os acentos. */
export function buildLinksCsv(
  links: LinkListItem[],
  columns: LinksExportColumnId[],
  context: ExportContext,
): string {
  const lines = [columns.map((column) => escapeCsvField(columnLabel(column)))];
  for (const link of links) {
    lines.push(
      columns.map((column) =>
        escapeCsvField(String(cellValue(link, column, context, false) ?? "")),
      ),
    );
  }
  return `﻿${lines.map((line) => line.join(CSV_DELIMITER)).join("\r\n")}\r\n`;
}

const XLSX_COLUMN_WIDTHS: Record<LinksExportColumnId, number> = {
  titulo: 32,
  slug: 18,
  link_curto: 48,
  destino: 52,
  tags: 28,
  status: 12,
  expira_em: 18,
  criado_em: 18,
};

export async function buildLinksXlsx(
  links: LinkListItem[],
  columns: LinksExportColumnId[],
  context: ExportContext,
): Promise<Buffer> {
  const header: Row = columns.map((column) => ({
    value: columnLabel(column),
    fontWeight: "bold" as const,
  }));
  const rows: Row[] = links.map((link) =>
    columns.map((column) => {
      const value = cellValue(link, column, context, true);
      return value instanceof Date
        ? { value, type: Date, format: "dd/mm/yyyy hh:mm" }
        : { value: value ?? "", type: String };
    }),
  );

  return writeXlsxFile([header, ...rows], {
    sheet: "Links",
    columns: columns.map((column) => ({ width: XLSX_COLUMN_WIDTHS[column] })),
    stickyRowsCount: 1,
    // Filtro no cabeçalho; o intervalo vai explícito porque a biblioteca não
    // sabe contar as colunas quando recebe as linhas prontas.
    autoFilter:
      links.length > 0
        ? {
            from: { row: 1, column: 1 },
            to: { row: links.length + 1, column: columns.length },
          }
        : false,
  }).toBuffer();
}
