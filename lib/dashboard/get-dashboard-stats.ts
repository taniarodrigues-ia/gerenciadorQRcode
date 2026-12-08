import { listLinksPage } from "@/lib/links/list-links";
import type { LinkListItem } from "@/lib/links/list-links";
import { createClient } from "@/lib/supabase/server";

export type DashboardStats = {
  totalLinks: number;
  activeCount: number;
  withExpirationCount: number;
  expiredCount: number;
  recentLinks: LinkListItem[];
};

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient();
  const now = new Date().toISOString();

  const [linksPage, expiredResult, withExpirationResult] = await Promise.all([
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
  ]);

  const totalLinks = linksPage.totalCount;
  const expiredCount = expiredResult.count ?? 0;

  return {
    totalLinks,
    activeCount: Math.max(0, totalLinks - expiredCount),
    withExpirationCount: withExpirationResult.count ?? 0,
    expiredCount,
    recentLinks: linksPage.items,
  };
}
