import type { LinkStatusSlice } from "@/lib/dashboard/chart-types";

/**
 * Filtro cruzado do dashboard (estilo Power BI), guardado na URL:
 * /dashboard?dia=2026-12-05&status=expirado&tag=<uuid>
 * Vários valores da mesma dimensão somam (OU); dimensões diferentes restringem (E).
 */
export type DashboardFilterDimension = "days" | "statuses" | "tagIds";

export type LinkStatus = LinkStatusSlice["status"];

export type DashboardFilters = {
  days: string[];
  statuses: LinkStatus[];
  tagIds: string[];
};

const PARAM_BY_DIMENSION: Record<DashboardFilterDimension, string> = {
  days: "dia",
  statuses: "status",
  tagIds: "tag",
};

const LINK_STATUSES: readonly LinkStatus[] = [
  "sem_expiracao",
  "ativo",
  "expirado",
];

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Limite por dimensão, para a URL e a consulta não crescerem sem fim. */
const MAX_VALUES_PER_DIMENSION = 31;

export const EMPTY_DASHBOARD_FILTERS: DashboardFilters = {
  days: [],
  statuses: [],
  tagIds: [],
};

function toArray(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

function uniqueValid<T extends string>(
  values: string[],
  isValid: (value: string) => value is T,
): T[] {
  return [...new Set(values.map((v) => v.trim()).filter(isValid))]
    .toSorted()
    .slice(0, MAX_VALUES_PER_DIMENSION);
}

function isIsoDay(value: string): value is string {
  if (!ISO_DAY.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function isLinkStatus(value: string): value is LinkStatus {
  return (LINK_STATUSES as readonly string[]).includes(value);
}

function isUuid(value: string): value is string {
  return UUID.test(value);
}

export function parseDashboardFilters(params: {
  dia?: string | string[];
  status?: string | string[];
  tag?: string | string[];
}): DashboardFilters {
  return {
    days: uniqueValid(toArray(params.dia), isIsoDay),
    statuses: uniqueValid(toArray(params.status), isLinkStatus),
    tagIds: uniqueValid(
      toArray(params.tag).map((v) => v.toLowerCase()),
      isUuid,
    ),
  };
}

export function hasDashboardFilters(filters: DashboardFilters): boolean {
  return (
    filters.days.length > 0 ||
    filters.statuses.length > 0 ||
    filters.tagIds.length > 0
  );
}

export function buildDashboardHref(filters: DashboardFilters): string {
  const params = new URLSearchParams();
  for (const dimension of Object.keys(
    PARAM_BY_DIMENSION,
  ) as DashboardFilterDimension[]) {
    for (const value of filters[dimension].toSorted()) {
      params.append(PARAM_BY_DIMENSION[dimension], value);
    }
  }
  const query = params.toString();
  return query ? `/dashboard?${query}` : "/dashboard";
}

/**
 * Clique num item de gráfico.
 * - Sem Cmd/Ctrl: seleciona só este item (substitui tudo). Se ele já era a
 *   única seleção, limpa os filtros.
 * - Com Cmd/Ctrl: liga/desliga o item mantendo os outros filtros.
 */
export function applyDashboardFilterClick(
  current: DashboardFilters,
  dimension: DashboardFilterDimension,
  value: string,
  additive: boolean,
): DashboardFilters {
  const values = current[dimension] as string[];
  const alreadySelected = values.includes(value);

  if (additive) {
    return {
      ...current,
      [dimension]: alreadySelected
        ? values.filter((v) => v !== value)
        : [...values, value].slice(0, MAX_VALUES_PER_DIMENSION),
    };
  }

  const onlyThisSelected =
    alreadySelected &&
    values.length === 1 &&
    Object.entries(current).every(
      ([key, list]) => key === dimension || list.length === 0,
    );

  if (onlyThisSelected) return EMPTY_DASHBOARD_FILTERS;
  return { ...EMPTY_DASHBOARD_FILTERS, [dimension]: [value] };
}

export function removeDashboardFilterValue(
  current: DashboardFilters,
  dimension: DashboardFilterDimension,
  value: string,
): DashboardFilters {
  return {
    ...current,
    [dimension]: (current[dimension] as string[]).filter((v) => v !== value),
  };
}

/** true quando o clique pede seleção múltipla (Cmd no macOS, Ctrl no resto). */
export function isAdditiveClick(event: {
  metaKey?: boolean;
  ctrlKey?: boolean;
}): boolean {
  return Boolean(event.metaKey || event.ctrlKey);
}
