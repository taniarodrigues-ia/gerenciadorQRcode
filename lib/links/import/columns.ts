import type {
  ImportColumnId,
  ImportTableResult,
  RawImportRecord,
} from "@/lib/links/import/types";

export const IMPORT_COLUMNS: readonly ImportColumnId[] = [
  "titulo",
  "slug",
  "destino",
  "tags",
  "expira",
];

export const IMPORT_MAX_ROWS = 1000;

const HEADER_ALIASES: Record<string, ImportColumnId> = {
  titulo: "titulo",
  slug: "slug",
  destino: "destino",
  tags: "tags",
  expira: "expira",
  expiraem: "expira",
};

function headerKey(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, "");
}

/** Reconhece o cabeçalho ignorando maiúsculas, acentos e espaços. */
export function matchImportHeader(raw: string): ImportColumnId | null {
  return HEADER_ALIASES[headerKey(raw)] ?? null;
}

/** Converte a tabela lida (1ª linha = cabeçalho) em registros da importação. */
export function tableToRecords(table: string[][]): ImportTableResult {
  const [header, ...body] = table;
  const emptyMessage = "O arquivo não tem nenhuma linha para importar.";
  if (!header) return { ok: false, message: emptyMessage };

  const indexById = new Map<ImportColumnId, number>();
  header.forEach((cell, index) => {
    const id = matchImportHeader(cell);
    if (id && !indexById.has(id)) indexById.set(id, index);
  });

  if (!indexById.has("titulo") || !indexById.has("destino")) {
    return {
      ok: false,
      message: "O arquivo precisa ter as colunas titulo e destino.",
    };
  }

  const records: RawImportRecord[] = [];
  body.forEach((cells, offset) => {
    if (cells.every((cell) => !cell.trim())) return;
    const record = { line: offset + 2 } as RawImportRecord;
    for (const id of IMPORT_COLUMNS) {
      const index = indexById.get(id);
      record[id] = index === undefined ? "" : (cells[index] ?? "").trim();
    }
    records.push(record);
  });

  if (records.length === 0) return { ok: false, message: emptyMessage };
  if (records.length > IMPORT_MAX_ROWS) {
    return {
      ok: false,
      message: `O arquivo tem ${records.length} linhas. O limite é ${IMPORT_MAX_ROWS} por importação.`,
    };
  }
  return { ok: true, records };
}
