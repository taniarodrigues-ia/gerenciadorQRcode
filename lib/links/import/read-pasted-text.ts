import { tableToRecords } from "@/lib/links/import/columns";
import { parseCsv } from "@/lib/links/import/parse-csv";
import type { ImportTableResult } from "@/lib/links/import/types";

/** Lê linhas coladas de uma planilha (tabulação, `;` ou `,`); aceita sem cabeçalho. */
export function readPastedText(text: string): ImportTableResult {
  if (!text.trim()) {
    return {
      ok: false,
      message: "Cole as linhas da planilha antes de continuar.",
    };
  }
  return tableToRecords(parseCsv(text), { allowHeaderless: true });
}
