import { DASHBOARD_CREATED_CHART_DAYS } from "@/lib/dashboard/dashboard-chart-constants";
import type {
  LinkStatusSlice,
  LinksCreatedDailyPoint,
  TopTagSlice,
} from "@/lib/dashboard/chart-types";
import { createClient } from "@/lib/supabase/server";

export { DASHBOARD_CREATED_CHART_DAYS };
export type { LinkStatusSlice, LinksCreatedDailyPoint, TopTagSlice };

const ptDayFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
});

function formatDayLabel(isoDay: string): string {
  const [year, month, day] = isoDay.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return ptDayFormatter.format(date);
}

function utcDayKey(isoTimestamp: string): string {
  return isoTimestamp.slice(0, 10);
}

function buildDailySeries(
  days: number,
  countByDay: Map<string, number>,
): LinksCreatedDailyPoint[] {
  const end = new Date();
  const endUtc = new Date(
    Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()),
  );
  const startUtc = new Date(endUtc);
  startUtc.setUTCDate(startUtc.getUTCDate() - (Math.max(days, 1) - 1));

  const series: LinksCreatedDailyPoint[] = [];
  for (
    let cursor = new Date(startUtc);
    cursor.getTime() <= endUtc.getTime();
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  ) {
    const day = cursor.toISOString().slice(0, 10);
    series.push({
      day,
      label: formatDayLabel(day),
      count: countByDay.get(day) ?? 0,
    });
  }

  return series;
}

async function fetchLinksCreatedDailyFallback(
  days = 30,
): Promise<LinksCreatedDailyPoint[]> {
  const supabase = await createClient();
  const end = new Date();
  const startUtc = new Date(
    Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()),
  );
  startUtc.setUTCDate(startUtc.getUTCDate() - (Math.max(days, 1) - 1));
  const since = startUtc.toISOString();

  const countByDay = new Map<string, number>();
  const pageSize = 1000;
  let from = 0;

  for (;;) {
    const { data, error } = await supabase
      .from("links")
      .select("created_at")
      .gte("created_at", since)
      .order("created_at", { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) {
      console.error("fetchLinksCreatedDailyFallback:", error.message);
      return [];
    }

    if (!data?.length) break;

    for (const row of data) {
      const key = utcDayKey(row.created_at);
      countByDay.set(key, (countByDay.get(key) ?? 0) + 1);
    }

    if (data.length < pageSize) break;
    from += pageSize;
  }

  return buildDailySeries(days, countByDay);
}

async function fetchTopTagsFallback(limit = 8): Promise<TopTagSlice[]> {
  const supabase = await createClient();
  const counts = new Map<string, number>();
  const pageSize = 1000;
  let from = 0;

  for (;;) {
    const { data, error } = await supabase
      .from("link_tags")
      .select("tags(name)")
      .range(from, from + pageSize - 1);

    if (error) {
      console.error("fetchTopTagsFallback:", error.message);
      return [];
    }

    if (!data?.length) break;

    for (const row of data) {
      const tag = row.tags;
      const name =
        tag && typeof tag === "object" && "name" in tag && tag.name
          ? String(tag.name)
          : null;
      if (!name) continue;
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }

    if (data.length < pageSize) break;
    from += pageSize;
  }

  return [...counts.entries()]
    .toSorted((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"))
    .slice(0, Math.max(limit, 1))
    .map(([tagName, count]) => ({ tagName, count }));
}

export async function fetchLinksCreatedDaily(
  days = 30,
): Promise<LinksCreatedDailyPoint[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("dashboard_links_created_daily", {
    p_days: days,
  });

  if (!error && data) {
    return data.map((row) => ({
      day: row.day,
      label: formatDayLabel(row.day),
      count: Number(row.link_count),
    }));
  }

  if (error) {
    console.warn(
      "dashboard_links_created_daily indisponível, usando fallback:",
      error.message,
    );
  }

  return fetchLinksCreatedDailyFallback(days);
}

export async function fetchTopTags(limit = 8): Promise<TopTagSlice[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("dashboard_top_tags", {
    p_limit: limit,
  });

  if (!error && data) {
    return data.map((row) => ({
      tagName: row.tag_name,
      count: Number(row.link_count),
    }));
  }

  if (error) {
    console.warn(
      "dashboard_top_tags indisponível, usando fallback:",
      error.message,
    );
  }

  return fetchTopTagsFallback(limit);
}

export function buildLinkStatusSlices(input: {
  totalLinks: number;
  withExpirationCount: number;
  expiredCount: number;
}): LinkStatusSlice[] {
  const semExpiracao = Math.max(
    0,
    input.totalLinks - input.withExpirationCount,
  );
  const expirados = input.expiredCount;
  const ativosComData = Math.max(
    0,
    input.withExpirationCount - input.expiredCount,
  );

  const slices: LinkStatusSlice[] = [
    {
      status: "sem_expiracao",
      label: "Sem expiração",
      value: semExpiracao,
    },
    {
      status: "ativo",
      label: "Expiração futura",
      value: ativosComData,
    },
    {
      status: "expirado",
      label: "Expirados",
      value: expirados,
    },
  ];

  return slices.filter((slice) => slice.value > 0);
}
