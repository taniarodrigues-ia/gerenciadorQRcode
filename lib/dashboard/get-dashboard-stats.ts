import { io } from "next/cache";
import {
  buildLinkStatusSlices,
  DASHBOARD_CREATED_CHART_DAYS,
  fetchLinksCreatedDaily,
  fetchTopTags,
  formatDayLabel,
  type LinkStatusSlice,
  type LinksCreatedDailyPoint,
  type TopTagSlice,
} from "@/lib/dashboard/chart-data";
import {
  EMPTY_DASHBOARD_FILTERS,
  hasDashboardFilters,
  type DashboardFilters,
} from "@/lib/dashboard/dashboard-filters";
import { listLinksPage } from "@/lib/links/list-links";
import type { LinkListItem } from "@/lib/links/list-links";
import { createClient } from "@/lib/supabase/server";

const TOP_TAGS_LIMIT = 8;
const RECENT_LINKS_LIMIT = 5;

export type DashboardStats = {
  totalLinks: number;
  activeCount: number;
  withExpirationCount: number;
  expiredCount: number;
  totalClicks: number;
  recentLinks: LinkListItem[];
  linksCreatedDaily: LinksCreatedDailyPoint[];
  linkStatusSlices: LinkStatusSlice[];
  topTags: TopTagSlice[];
  /** Filtros aplicados de fato (vazio se o filtro cruzado não estiver disponível). */
  filters: DashboardFilters;
  /** Nome de cada tag filtrada, para mostrar no resumo dos filtros. */
  filterTagNames: Record<string, string>;
  /** false enquanto a função SQL do filtro cruzado não existir no banco. */
  crossFilterAvailable: boolean;
};

type FilteredStatsJson = {
  total: number;
  with_expiration: number;
  expired: number;
  total_clicks: number;
  daily: { day: string; count: number }[];
  statuses: { status: LinkStatusSlice["status"]; count: number }[];
  tags: { tag_id: string; tag_name: string; count: number }[];
  recent: {
    id: string;
    slug: string;
    title: string | null;
    destination_url: string;
    created_at: string;
    expires_at: string | null;
    tags: { id: string; name: string }[];
  }[];
};

const STATUS_LABELS: Record<LinkStatusSlice["status"], string> = {
  sem_expiracao: "Sem expiração",
  ativo: "Expiração futura",
  expirado: "Expirados",
};
const STATUS_ORDER: LinkStatusSlice["status"][] = [
  "sem_expiracao",
  "ativo",
  "expirado",
];

function toArrayOrNull(values: string[]): string[] | null {
  return values.length > 0 ? values : null;
}

async function fetchFilteredStats(
  filters: DashboardFilters,
): Promise<DashboardStats | null> {
  const supabase = await createClient();

  const [{ data, error }, tagNamesResult] = await Promise.all([
    supabase.rpc("dashboard_filtered_stats", {
      p_days: DASHBOARD_CREATED_CHART_DAYS,
      p_filter_days: toArrayOrNull(filters.days),
      p_statuses: toArrayOrNull(filters.statuses),
      p_tag_ids: toArrayOrNull(filters.tagIds),
      p_tags_limit: TOP_TAGS_LIMIT,
      p_recent_limit: RECENT_LINKS_LIMIT,
    }),
    filters.tagIds.length > 0
      ? supabase.from("tags").select("id, name").in("id", filters.tagIds)
      : Promise.resolve({ data: [] as { id: string; name: string }[] }),
  ]);

  if (error || !data) {
    if (error) {
      console.warn(
        "dashboard_filtered_stats indisponível, usando consulta sem filtro:",
        error.message,
      );
    }
    return null;
  }

  const stats = data as unknown as FilteredStatsJson;
  const totalLinks = Number(stats.total);
  const expiredCount = Number(stats.expired);
  const statusCounts = new Map(
    stats.statuses.map((row) => [row.status, Number(row.count)]),
  );

  return {
    totalLinks,
    activeCount: Math.max(0, totalLinks - expiredCount),
    withExpirationCount: Number(stats.with_expiration),
    expiredCount,
    totalClicks: Number(stats.total_clicks ?? 0),
    recentLinks: stats.recent.map((link) => ({
      id: link.id,
      slug: link.slug,
      title: link.title,
      destinationUrl: link.destination_url,
      createdAt: link.created_at,
      expiresAt: link.expires_at,
      isActive: true,
      inactiveDestinationUrl: null,
      expiredDestinationUrl: null,
      clickCount: 0,
      tags: link.tags,
    })),
    linksCreatedDaily: stats.daily.map((row) => ({
      day: row.day,
      label: formatDayLabel(row.day),
      count: Number(row.count),
    })),
    linkStatusSlices: STATUS_ORDER.map((status) => ({
      status,
      label: STATUS_LABELS[status],
      value: statusCounts.get(status) ?? 0,
    })).filter((slice) => slice.value > 0),
    topTags: stats.tags.map((row) => ({
      tagId: row.tag_id,
      tagName: row.tag_name,
      count: Number(row.count),
    })),
    filters,
    filterTagNames: Object.fromEntries(
      (tagNamesResult.data ?? []).map((tag) => [tag.id, tag.name]),
    ),
    crossFilterAvailable: true,
  };
}

/** Cálculo anterior, sem filtro cruzado (usado se a função nova não existir). */
async function fetchUnfilteredStats(): Promise<DashboardStats> {
  const supabase = await createClient();
  const now = new Date().toISOString();

  const [
    linksPage,
    expiredResult,
    withExpirationResult,
    totalClicksResult,
    linksCreatedDaily,
    topTags,
  ] = await Promise.all([
    listLinksPage({ page: 1, pageSize: RECENT_LINKS_LIMIT }),
    supabase
      .from("links")
      .select("id", { count: "exact", head: true })
      .not("expires_at", "is", null)
      .lt("expires_at", now),
    supabase
      .from("links")
      .select("id", { count: "exact", head: true })
      .not("expires_at", "is", null),
    supabase.rpc("dashboard_total_clicks"),
    fetchLinksCreatedDaily(DASHBOARD_CREATED_CHART_DAYS),
    fetchTopTags(TOP_TAGS_LIMIT),
  ]);

  const totalLinks = linksPage.totalCount;
  const expiredCount = expiredResult.count ?? 0;
  const withExpirationCount = withExpirationResult.count ?? 0;

  const totalClicks = Number(totalClicksResult.data ?? 0);

  return {
    totalLinks,
    activeCount: Math.max(0, totalLinks - expiredCount),
    withExpirationCount,
    expiredCount,
    totalClicks,
    recentLinks: linksPage.items,
    linksCreatedDaily,
    linkStatusSlices: buildLinkStatusSlices({
      totalLinks,
      withExpirationCount,
      expiredCount,
    }),
    topTags,
    filters: EMPTY_DASHBOARD_FILTERS,
    filterTagNames: {},
    crossFilterAvailable: false,
  };
}

export async function getDashboardStats(
  filters: DashboardFilters = EMPTY_DASHBOARD_FILTERS,
): Promise<DashboardStats> {
  // Os números dependem do horário atual (expirados, últimos 14 dias):
  // io() tira este trecho da pré-renderização e o calcula a cada visita.
  await io();

  const filtered = await fetchFilteredStats(filters);
  if (filtered) return filtered;

  const unfiltered = await fetchUnfilteredStats();
  if (hasDashboardFilters(filters)) {
    console.warn(
      "Filtros do dashboard ignorados: aplique a migration dashboard_filtered_stats.",
    );
  }
  return unfiltered;
}
