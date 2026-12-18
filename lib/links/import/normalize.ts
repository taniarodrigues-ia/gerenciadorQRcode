import type {
  ImportRow,
  ParsedExpiry,
  RawImportRecord,
} from "@/lib/links/import/types";

function stripAccents(value: string): string {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

/** Minúsculas, sem acento, espaço/sublinhado → hífen, só a-z0-9-, até 32 caracteres. */
export function normalizeImportSlug(raw: string): string {
  return stripAccents(raw)
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32)
    .replace(/-+$/g, "");
}

/** Chave para comparar tags ignorando maiúsculas e acentos. */
export function tagMatchKey(name: string): string {
  return stripAccents(name).toLocaleLowerCase("pt-BR").trim();
}

export function splitImportTags(raw: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const part of raw.split(",")) {
    const name = part.trim();
    if (!name) continue;
    const key = tagMatchKey(name);
    if (seen.has(key)) continue;
    seen.add(key);
    tags.push(name);
  }
  return tags;
}

const EXPIRY_PATTERN = /^(\d{2})\/(\d{2})\/(\d{4})(?:,?\s+(\d{2}):(\d{2}))?$/;

/** `dd/mm/aaaa hh:mm` (sem hora = 23:59) no fuso do navegador; "Sem expiração" = sem data. */
export function parseImportExpiry(raw: string): ParsedExpiry {
  const value = raw.trim();
  if (!value) return { kind: "empty" };
  if (tagMatchKey(value) === "sem expiracao") return { kind: "none" };

  const match = EXPIRY_PATTERN.exec(value);
  if (!match) return { kind: "invalid" };
  const [day, month, year] = match.slice(1, 4).map(Number);
  const hour = match[4] === undefined ? 23 : Number(match[4]);
  const minute = match[5] === undefined ? 59 : Number(match[5]);
  if (hour > 23 || minute > 59) return { kind: "invalid" };

  const date = new Date(year, month - 1, day, hour, minute);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return { kind: "invalid" };
  }
  return { kind: "date", iso: date.toISOString() };
}

export function recordsToImportRows(records: RawImportRecord[]): ImportRow[] {
  return records.map((record) => ({
    id: `l${record.line}`,
    line: record.line,
    title: record.titulo,
    slug: normalizeImportSlug(record.slug || record.titulo),
    originalSlug: record.slug,
    destination: record.destino,
    tags: splitImportTags(record.tags),
    expira: record.expira,
    updateConfirmed: false,
    ignored: false,
  }));
}
