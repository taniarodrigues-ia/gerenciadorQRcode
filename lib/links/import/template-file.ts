import writeXlsxFile, { type Row } from "write-excel-file/node";
import { IMPORT_COLUMNS } from "@/lib/links/import/columns";
import type { ImportColumnId } from "@/lib/links/import/types";

export const IMPORT_TEMPLATE_EXAMPLE: Record<ImportColumnId, string> = {
  titulo: "Link de exemplo",
  slug: "link-exemplo",
  destino: "https://exemplo.com",
  tags: "Marketing",
  expira: "31/12/2030 18:00",
};

const TEMPLATE_COLUMN_WIDTHS: Record<ImportColumnId, number> = {
  titulo: 32,
  slug: 20,
  destino: 48,
  tags: 28,
  expira: 18,
};

/** Mesmo padrão da exportação: BOM, `;` e CRLF. */
export function buildImportTemplateCsv(): string {
  const header = IMPORT_COLUMNS.join(";");
  const example = IMPORT_COLUMNS.map((id) => IMPORT_TEMPLATE_EXAMPLE[id]).join(
    ";",
  );
  return `﻿${header}\r\n${example}\r\n`;
}

export async function buildImportTemplateXlsx(): Promise<Buffer> {
  const header: Row = IMPORT_COLUMNS.map((id) => ({
    value: id,
    fontWeight: "bold" as const,
  }));
  const example: Row = IMPORT_COLUMNS.map((id) => ({
    value: IMPORT_TEMPLATE_EXAMPLE[id],
    type: String,
  }));
  return writeXlsxFile([header, example], {
    sheet: "Links",
    columns: IMPORT_COLUMNS.map((id) => ({
      width: TEMPLATE_COLUMN_WIDTHS[id],
    })),
    stickyRowsCount: 1,
  }).toBuffer();
}
