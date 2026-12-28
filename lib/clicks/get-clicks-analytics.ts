import { createClient } from "@/lib/supabase/server";

const TAGS_CHART_LIMIT = 12;
const TOP_LINKS_LIMIT = 10;

export type ClicksTagSlice = {
  tagId: string | null;
  tagName: string;
  clicks: number;
  linkCount: number;
};

export type ClicksTopLink = {
  id: string;
  slug: string;
  title: string | null;
  clicks: number;
};

export type ClicksBucketSlice = {
  key: string;
  label: string;
  linkCount: number;
  clicks: number;
};

export type ClicksEngagementSlice = {
  key: "with_clicks" | "without_clicks";
  label: string;
  linkCount: number;
  clicks: number;
};

export type ClicksAnalytics = {
  totalClicks: number;
  totalLinks: number;
  linksWithClicks: number;
  linksWithoutClicks: number;
  maxClicks: number;
  topLinkSlug: string | null;
  topLinkTitle: string | null;
  averageClicksPerLink: number;
  tagSlices: ClicksTagSlice[];
  topLinks: ClicksTopLink[];
  bucketSlices: ClicksBucketSlice[];
  engagementSlices: ClicksEngagementSlice[];
};

const BUCKET_LABELS: Record<string, string> = {
  zero: "Sem cliques",
  "1-10": "1 a 10 cliques",
  "11-100": "11 a 100 cliques",
  "100+": "Mais de 100 cliques",
};

const BUCKET_ORDER = ["zero", "1-10", "11-100", "100+"] as const;

type RpcJson = {
  totals: {
    total_clicks: number;
    total_links: number;
    links_with_clicks: number;
    links_without_clicks: number;
    max_clicks: number;
    top_link_slug: string | null;
    top_link_title: string | null;
  };
  tags: {
    tag_id: string;
    tag_name: string;
    click_count: number;
    link_count: number;
  }[];
  untagged: {
    click_count: number;
    link_count: number;
  };
  top_links: {
    id: string;
    slug: string;
    title: string | null;
    click_count: number;
  }[];
  buckets: {
    bucket_key: string;
    link_count: number;
    click_count: number;
  }[];
};

function mapRpc(data: RpcJson): ClicksAnalytics {
  const totals = data.totals;
  const totalLinks = Number(totals.total_links);
  const totalClicks = Number(totals.total_clicks);
  const untagged = data.untagged ?? { click_count: 0, link_count: 0 };

  const tagSlices: ClicksTagSlice[] = [
    ...data.tags.map((row) => ({
      tagId: row.tag_id,
      tagName: row.tag_name,
      clicks: Number(row.click_count),
      linkCount: Number(row.link_count),
    })),
  ];

  if (Number(untagged.link_count) > 0) {
    tagSlices.push({
      tagId: null,
      tagName: "Sem tag",
      clicks: Number(untagged.click_count),
      linkCount: Number(untagged.link_count),
    });
  }

  tagSlices.sort(
    (a, b) => b.clicks - a.clicks || a.tagName.localeCompare(b.tagName),
  );

  const bucketMap = new Map(
    (data.buckets ?? []).map((row) => [
      row.bucket_key,
      {
        key: row.bucket_key,
        label: BUCKET_LABELS[row.bucket_key] ?? row.bucket_key,
        linkCount: Number(row.link_count),
        clicks: Number(row.click_count),
      },
    ]),
  );

  const bucketSlices = BUCKET_ORDER.map(
    (key) =>
      bucketMap.get(key) ?? {
        key,
        label: BUCKET_LABELS[key],
        linkCount: 0,
        clicks: 0,
      },
  );

  const linksWithClicks = Number(totals.links_with_clicks);
  const linksWithoutClicks = Number(totals.links_without_clicks);

  const engagementSlices: ClicksEngagementSlice[] = [
    {
      key: "with_clicks",
      label: "Links com cliques",
      linkCount: linksWithClicks,
      clicks: totalClicks,
    },
    {
      key: "without_clicks",
      label: "Links sem cliques",
      linkCount: linksWithoutClicks,
      clicks: 0,
    },
  ];

  return {
    totalClicks,
    totalLinks,
    linksWithClicks,
    linksWithoutClicks,
    maxClicks: Number(totals.max_clicks),
    topLinkSlug: totals.top_link_slug,
    topLinkTitle: totals.top_link_title,
    averageClicksPerLink: totalLinks > 0 ? totalClicks / totalLinks : 0,
    tagSlices,
    topLinks: (data.top_links ?? []).map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      clicks: Number(row.click_count),
    })),
    bucketSlices,
    engagementSlices,
  };
}

export async function getClicksAnalytics(): Promise<ClicksAnalytics> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("dashboard_clicks_analytics", {
    p_tags_limit: TAGS_CHART_LIMIT,
    p_links_limit: TOP_LINKS_LIMIT,
  });

  const emptyPayload: RpcJson = {
    totals: {
      total_clicks: 0,
      total_links: 0,
      links_with_clicks: 0,
      links_without_clicks: 0,
      max_clicks: 0,
      top_link_slug: null,
      top_link_title: null,
    },
    tags: [],
    untagged: { click_count: 0, link_count: 0 },
    top_links: [],
    buckets: [],
  };

  if (error || !data) {
    console.error("dashboard_clicks_analytics:", error?.message ?? "sem dados");
    return mapRpc(emptyPayload);
  }

  return mapRpc(data as unknown as RpcJson);
}
