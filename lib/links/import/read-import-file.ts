import { readSheet } from "read-excel-file/universal";
import { tableToRecords } from "@/lib/links/import/columns";
import { excelCellToText } from "@/lib/links/import/excel-cell";
import { decodeCsvBytes, parseCsv } from "@/lib/links/import/parse-csv";
import type { ImportTableResult } from "@/lib/links/import/types";

/** Lê um arquivo .csv ou .xlsx escolhido no navegador (nada é enviado ao servidor). */
export async function readImportFile(file: File): Promise<ImportTableResult> {
  const name = file.name.toLowerCase();
  try {
    if (name.endsWith(".csv")) {
      const text = decodeCsvBytes(new Uint8Array(await file.arrayBuffer()));
      return tableToRecords(parseCsv(text));
    }
    if (name.endsWith(".xlsx")) {
      const sheet = await readSheet(file);
      return tableToRecords(
        sheet.map((row) => row.map((cell) => excelCellToText(cell))),
      );
    }
    return { ok: false, message: "Use um arquivo .csv ou .xlsx." };
  } catch {
    return { ok: false, message: "Não foi possível ler o arquivo." };
  }
}
