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
  // Dados copiados de planilha vêm separados por tabulação: se houver alguma, ela manda.
  const table = parseCsv(text, text.includes("\t") ? { delimiter: "\t" } : {});
  const result = tableToRecords(table, { allowHeaderless: true });
  // Sem cabeçalho, precisa ao menos de titulo, slug e destino (ordem do modelo).
  if (result.ok && result.headerless && table.every((row) => row.length < 3)) {
    return {
      ok: false,
      message:
        "Não reconheci as colunas. Copie também o cabeçalho (titulo, slug, destino, tags, expira).",
    };
  }
  return result;
}
