import { createClient } from "@/lib/supabase/server";
import { LINKS_PAGE_SIZE, getTotalPages } from "@/lib/links/pagination";
import {
  extractCreatedAtDayRanges,
  postgrestCreatedAtDayClause,
} from "@/lib/links/search-created-at";
import {
  escapeIlikePattern,
  searchSuggestsNoExpiration,
} from "@/lib/links/search-query";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export type LinkListItem = {
  id: string;
  slug: string;
  title: string | null;
  destinationUrl: string;
  createdAt: string;
  expiresAt: string | null;
  tags: { id: string; name: string }[];
};

export type ListLinksPageResult = {
  items: LinkListItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  searchQuery: string;
};

type LinkTagsJoinRow = {
  tags: { id: string; name: string } | null;
};

type LinkQueryRow = {
  id: string;
  slug: string;
  title: string | null;
  destination_url: string;
  created_at: string;
  expires_at: string | null;
  link_tags: LinkTagsJoinRow[] | null;
};

const linkSelect = `
  id,
  slug,
  title,
  destination_url,
  created_at,
  expires_at,
  link_tags (
    tags ( id, name )
  )
`;

function mapLinkRows(data: LinkQueryRow[]): LinkListItem[] {
  return data.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    destinationUrl: row.destination_url,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    tags: (row.link_tags ?? []).flatMap((join) =>
      join.tags ? [join.tags] : [],
    ),
  }));
}

async function findLinkIdsByTagName(
  supabase: SupabaseClient<Database>,
  term: string,
): Promise<string[]> {
  if (!term) return [];

  const { data, error } = await supabase
    .from("link_tags")
    .select("link_id, tags!inner(name)")
    .ilike("tags.name", `%${term}%`);

  if (error) return [];

  return [...new Set((data ?? []).map((row) => row.link_id))];
}

function buildSearchOrFilter(
  rawQuery: string,
  tagLinkIds: string[],
): string | null {
  const trimmed = rawQuery.trim();
  if (!trimmed) return null;

  const pattern = escapeIlikePattern(trimmed);
  const parts = [
    `title.ilike.%${pattern}%`,
    `slug.ilike.%${pattern}%`,
    `destination_url.ilike.%${pattern}%`,
  ];

  if (searchSuggestsNoExpiration(trimmed)) {
    parts.push("expires_at.is.null");
  }

  if (tagLinkIds.length > 0) {
    parts.push(`id.in.(${tagLinkIds.join(",")})`);
  }

  for (const dayRange of extractCreatedAtDayRanges(rawQuery)) {
    parts.push(postgrestCreatedAtDayClause(dayRange));
  }

  return parts.join(",");
}

export async function listLinksPage(options?: {
  page?: number;
  pageSize?: number;
  q?: string;
}): Promise<ListLinksPageResult> {
  const pageSize = options?.pageSize ?? LINKS_PAGE_SIZE;
  const requestedPage = options?.page ?? 1;
  const searchQuery = options?.q?.trim() ?? "";

  const supabase = await createClient();

  const tagLinkIds = searchQuery
    ? await findLinkIdsByTagName(supabase, escapeIlikePattern(searchQuery))
    : [];

  const orFilter = buildSearchOrFilter(searchQuery, tagLinkIds);

  let countQuery = supabase
    .from("links")
    .select("id", { count: "exact", head: true });

  if (orFilter) {
    countQuery = countQuery.or(orFilter);
  }

  const { count, error: countError } = await countQuery;
  if (countError) {
    throw new Error(countError.message);
  }

  const totalCount = count ?? 0;
  const totalPages = getTotalPages(totalCount, pageSize);
  const page = Math.min(Math.max(1, requestedPage), Math.max(1, totalPages));
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let dataQuery = supabase
    .from("links")
    .select(linkSelect)
    .order("created_at", { ascending: false });

  if (orFilter) {
    dataQuery = dataQuery.or(orFilter);
  }

  const { data, error } = await dataQuery.range(from, to);

  if (error) {
    throw new Error(error.message);
  }

  return {
    items: mapLinkRows((data ?? []) as LinkQueryRow[]),
    totalCount,
    page,
    pageSize,
    totalPages,
    searchQuery,
  };
}

/** @deprecated Preferir listLinksPage para listagens paginadas. */
export async function listLinks(): Promise<LinkListItem[]> {
  const result = await listLinksPage({ page: 1, pageSize: 10_000 });
  return result.items;
}
