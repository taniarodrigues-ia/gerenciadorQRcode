/** Formatos de arquivo da exportação da lista de links. */
export const LINKS_EXPORT_FORMATS = ["xlsx", "csv"] as const;
export type LinksExportFormat = (typeof LINKS_EXPORT_FORMATS)[number];

export const LINKS_EXPORT_FORMAT_LABELS: Record<LinksExportFormat, string> = {
  xlsx: "Excel (.xlsx)",
  csv: "CSV (separado por ;)",
};

/** Colunas que podem ir para o arquivo, na ordem em que saem. */
export const LINKS_EXPORT_COLUMNS = [
  { id: "titulo", label: "Título" },
  { id: "slug", label: "Slug" },
  { id: "link_curto", label: "Link curto" },
  { id: "destino", label: "Destino" },
  { id: "tags", label: "Tags" },
  { id: "status", label: "Status" },
  { id: "expira_em", label: "Expira em" },
  { id: "criado_em", label: "Criado em" },
] as const;

export type LinksExportColumnId = (typeof LINKS_EXPORT_COLUMNS)[number]["id"];

const COLUMN_IDS = new Set<string>(LINKS_EXPORT_COLUMNS.map((c) => c.id));

export function isLinksExportFormat(
  value: string | null,
): value is LinksExportFormat {
  return (LINKS_EXPORT_FORMATS as readonly string[]).includes(value ?? "");
}

/** Mantém só colunas conhecidas, sem repetir, na ordem padrão. */
export function normalizeLinksExportColumns(
  values: readonly string[],
): LinksExportColumnId[] {
  const picked = new Set(values.filter((value) => COLUMN_IDS.has(value)));
  return LINKS_EXPORT_COLUMNS.map((column) => column.id).filter((id) =>
    picked.has(id),
  );
}

/** Teto de linhas por arquivo, para a exportação não travar o servidor. */
export const LINKS_EXPORT_MAX_ROWS = 50_000;
