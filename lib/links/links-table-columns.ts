export const LINKS_TABLE_COLUMNS_STORAGE_KEY =
  "qr-links-table-column-widths:v4";

export type LinksTableColumnId =
  | "title"
  | "shortUrl"
  | "destination"
  | "tags"
  | "expiration"
  | "clicks"
  | "createdAt"
  | "actions";

export type LinksTableColumnConfig = {
  id: LinksTableColumnId;
  label: string;
  defaultPercent: number;
  minPercent: number;
};

export const LINKS_TABLE_COLUMN_CONFIG: LinksTableColumnConfig[] = [
  { id: "title", label: "Título", defaultPercent: 14, minPercent: 10 },
  { id: "shortUrl", label: "Link curto", defaultPercent: 17, minPercent: 12 },
  { id: "destination", label: "Destino", defaultPercent: 17, minPercent: 12 },
  { id: "tags", label: "Tags", defaultPercent: 10, minPercent: 8 },
  { id: "expiration", label: "Expiração", defaultPercent: 13, minPercent: 11 },
  { id: "clicks", label: "Cliques", defaultPercent: 7, minPercent: 6 },
  { id: "createdAt", label: "Criado em", defaultPercent: 15, minPercent: 12 },
  { id: "actions", label: "Ações", defaultPercent: 7, minPercent: 6 },
];

export type LinksTableColumnWidths = Record<LinksTableColumnId, number>;

export function getDefaultLinksTableColumnWidths(): LinksTableColumnWidths {
  return Object.fromEntries(
    LINKS_TABLE_COLUMN_CONFIG.map((column) => [
      column.id,
      column.defaultPercent,
    ]),
  ) as LinksTableColumnWidths;
}

function normalizeWidths(
  widths: LinksTableColumnWidths,
): LinksTableColumnWidths {
  const clamped = { ...widths };
  let total = 0;

  for (const column of LINKS_TABLE_COLUMN_CONFIG) {
    const value = clamped[column.id];
    const safe = Number.isFinite(value)
      ? Math.max(column.minPercent, value)
      : column.defaultPercent;
    clamped[column.id] = safe;
    total += safe;
  }

  if (total <= 0) {
    return getDefaultLinksTableColumnWidths();
  }

  const normalized = { ...clamped };
  for (const column of LINKS_TABLE_COLUMN_CONFIG) {
    normalized[column.id] = (clamped[column.id] / total) * 100;
  }

  return normalized;
}

export function loadLinksTableColumnWidths(): LinksTableColumnWidths {
  if (typeof window === "undefined") {
    return getDefaultLinksTableColumnWidths();
  }

  try {
    const raw = window.localStorage.getItem(LINKS_TABLE_COLUMNS_STORAGE_KEY);
    if (!raw) return getDefaultLinksTableColumnWidths();

    const parsed = JSON.parse(raw) as Partial<LinksTableColumnWidths>;
    const merged = getDefaultLinksTableColumnWidths();

    for (const column of LINKS_TABLE_COLUMN_CONFIG) {
      const value = parsed[column.id];
      if (typeof value === "number" && Number.isFinite(value)) {
        merged[column.id] = value;
      }
    }

    return enforceColumnMinimums(merged);
  } catch {
    return getDefaultLinksTableColumnWidths();
  }
}

/** Garante larguras salvas antigas respeitem mínimos atuais (ex.: coluna Ações). */
function enforceColumnMinimums(
  widths: LinksTableColumnWidths,
): LinksTableColumnWidths {
  const next = { ...widths };
  for (const column of LINKS_TABLE_COLUMN_CONFIG) {
    if (next[column.id] < column.minPercent) {
      next[column.id] = column.minPercent;
    }
  }
  return normalizeWidths(next);
}

export function saveLinksTableColumnWidths(widths: LinksTableColumnWidths) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(
      LINKS_TABLE_COLUMNS_STORAGE_KEY,
      JSON.stringify(normalizeWidths(widths)),
    );
  } catch {
    // quota / modo privado
  }
}

export function resizeAdjacentColumns(
  widths: LinksTableColumnWidths,
  leftId: LinksTableColumnId,
  rightId: LinksTableColumnId,
  deltaPercent: number,
): LinksTableColumnWidths {
  const leftConfig = LINKS_TABLE_COLUMN_CONFIG.find((c) => c.id === leftId)!;
  const rightConfig = LINKS_TABLE_COLUMN_CONFIG.find((c) => c.id === rightId)!;

  const left = widths[leftId];
  const right = widths[rightId];
  const pairTotal = left + right;

  let nextLeft = left + deltaPercent;
  nextLeft = Math.max(leftConfig.minPercent, nextLeft);
  nextLeft = Math.min(pairTotal - rightConfig.minPercent, nextLeft);

  const nextRight = pairTotal - nextLeft;

  return normalizeWidths({
    ...widths,
    [leftId]: nextLeft,
    [rightId]: nextRight,
  });
}
