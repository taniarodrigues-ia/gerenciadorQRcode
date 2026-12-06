export function normalizeLinkSearchText(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/** Escapa curingas do ILIKE no padrão passado ao PostgREST. */
export function escapeIlikePattern(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_");
}

export function searchSuggestsNoExpiration(rawQuery: string): boolean {
  const normalized = normalizeLinkSearchText(rawQuery.trim());
  return (
    normalized.includes("sem expiracao") || normalized.includes("sem expira")
  );
}
