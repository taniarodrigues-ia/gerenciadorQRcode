import { io } from "next/cache";
import {
  buildLinkStatusSlices,
  DASHBOARD_CREATED_CHART_DAYS,
  fetchLinksCreatedDaily,
  fetchTopTags,
  type LinkStatusSlice,
  type LinksCreatedDailyPoint,
  type TopTagSlice,
} from "@/lib/dashboard/chart-data";
import { listLinksPage } from "@/lib/links/list-links";
import type { LinkListItem } from "@/lib/links/list-links";
import { createClient } from "@/lib/supabase/server";

export type DashboardStats = {
  totalLinks: number;
  activeCount: number;
  withExpirationCount: number;
  expiredCount: number;
  recentLinks: LinkListItem[];
  linksCreatedDaily: LinksCreatedDailyPoint[];
  linkStatusSlices: LinkStatusSlice[];
  topTags: TopTagSlice[];
};

export async function getDashboardStats(): Promise<DashboardStats> {
  // Os números dependem do horário atual (expirados, últimos 30 dias):
  // io() tira este trecho da pré-renderização e o calcula a cada visita.
  await io();
  const supabase = await createClient();
  const now = new Date().toISOString();

  const [
    linksPage,
    expiredResult,
    withExpirationResult,
    linksCreatedDaily,
    topTags,
  ] = await Promise.all([
    listLinksPage({ page: 1, pageSize: 5 }),
    supabase
      .from("links")
      .select("id", { count: "exact", head: true })
      .not("expires_at", "is", null)
      .lt("expires_at", now),
    supabase
      .from("links")
      .select("id", { count: "exact", head: true })
      .not("expires_at", "is", null),
    fetchLinksCreatedDaily(DASHBOARD_CREATED_CHART_DAYS),
    fetchTopTags(8),
  ]);

  const totalLinks = linksPage.totalCount;
  const expiredCount = expiredResult.count ?? 0;
  const withExpirationCount = withExpirationResult.count ?? 0;

  return {
    totalLinks,
    activeCount: Math.max(0, totalLinks - expiredCount),
    withExpirationCount,
    expiredCount,
    recentLinks: linksPage.items,
    linksCreatedDaily,
    linkStatusSlices: buildLinkStatusSlices({
      totalLinks,
      withExpirationCount,
      expiredCount,
    }),
    topTags,
  };
}
