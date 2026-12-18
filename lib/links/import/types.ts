export type ImportColumnId = "titulo" | "slug" | "destino" | "tags" | "expira";

/** Uma linha do arquivo; `line` é o número da linha no arquivo (cabeçalho = 1). */
export type RawImportRecord = { line: number } & Record<ImportColumnId, string>;

export type ImportTableResult =
  { ok: true; records: RawImportRecord[] } | { ok: false; message: string };
