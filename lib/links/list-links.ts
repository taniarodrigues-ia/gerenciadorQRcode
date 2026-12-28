import { createClient } from "@/lib/supabase/server";
import {
  LINKS_PAGE_SIZE,
  getTotalPages,
  shouldUseCursorPagination,
} from "@/lib/links/pagination";
import {
  type LinksPageCursor,
  linksPageCursorFromItem,
  postgrestKeysetAfterFilter,
  postgrestKeysetBeforeFilter,
} from "@/lib/links/pagination-cursor";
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
  isActive: boolean;
  inactiveDestinationUrl: string | null;
  expiredDestinationUrl: string | null;
  clickCount: number;
  tags: { id: string; name: string }[];
};

export type ListLinksPageResult = {
  items: LinkListItem[];
  totalCount: number;
  page: number | null;
  pageSize: number;
  totalPages: number;
  searchQuery: string;
  tagFilterIds: string[];
  paginationMode: "offset" | "cursor";
  hasPrevPage: boolean;
  hasNextPage: boolean;
  pageCursors: {
    first: LinksPageCursor;
    last: LinksPageCursor;
  } | null;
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
  is_active: boolean;
  inactive_destination_url: string | null;
  expired_destination_url: string | null;
  click_count: number;
  link_tags: LinkTagsJoinRow[] | null;
};

const linkSelect = `
  id,
  slug,
  title,
  destination_url,
  created_at,
  expires_at,
  is_active,
  inactive_destination_url,
  expired_destination_url,
  click_count,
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
    isActive: row.is_active ?? true,
    inactiveDestinationUrl: row.inactive_destination_url,
    expiredDestinationUrl: row.expired_destination_url,
    clickCount: Number(row.click_count ?? 0),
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

async function findLinkIdsByTagIds(
  supabase: SupabaseClient<Database>,
  tagIds: string[],
): Promise<string[]> {
  if (tagIds.length === 0) return [];

  const { data, error } = await supabase
    .from("link_tags")
    .select("link_id")
    .in("tag_id", tagIds);

  if (error) return [];

  return [...new Set((data ?? []).map((row) => row.link_id))];
}

function emptyListLinksPageResult(options: {
  pageSize: number;
  searchQuery: string;
  tagFilterIds: string[];
}): ListLinksPageResult {
  return {
    items: [],
    totalCount: 0,
    page: null,
    pageSize: options.pageSize,
    totalPages: 1,
    searchQuery: options.searchQuery,
    tagFilterIds: options.tagFilterIds,
    paginationMode: "offset",
    hasPrevPage: false,
    hasNextPage: false,
    pageCursors: null,
  };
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

function applySearchFilter<T extends { or: (filter: string) => T }>(
  query: T,
  orFilter: string | null,
): T {
  if (orFilter) {
    return query.or(orFilter);
  }
  return query;
}

function applyTagIdFilter<Q>(
  query: Q & { in: (column: string, values: string[]) => Q },
  linkIdsForTag: string[] | null,
): Q {
  if (linkIdsForTag === null) {
    return query;
  }
  return query.in("id", linkIdsForTag);
}

export async function listLinksPage(options?: {
  page?: number;
  pageSize?: number;
  q?: string;
  tagIds?: string[];
  after?: LinksPageCursor | null;
  before?: LinksPageCursor | null;
}): Promise<ListLinksPageResult> {
  const pageSize = options?.pageSize ?? LINKS_PAGE_SIZE;
  const requestedPage = options?.page ?? 1;
  const searchQuery = options?.q?.trim() ?? "";
  const tagFilterIds = [...new Set(options?.tagIds ?? [])];
  const afterCursor = options?.after ?? null;
  const beforeCursor = options?.before ?? null;
  const cursorActive = Boolean(afterCursor ?? beforeCursor);
  const fetchLimit = pageSize + 1;

  const supabase = await createClient();

  let linkIdsForTagFilter: string[] | null = null;
  if (tagFilterIds.length > 0) {
    linkIdsForTagFilter = await findLinkIdsByTagIds(supabase, tagFilterIds);
    if (linkIdsForTagFilter.length === 0) {
      return emptyListLinksPageResult({
        pageSize,
        searchQuery,
        tagFilterIds,
      });
    }
  }

  const tagLinkIds = searchQuery
    ? await findLinkIdsByTagName(supabase, escapeIlikePattern(searchQuery))
    : [];

  const orFilter = buildSearchOrFilter(searchQuery, tagLinkIds);

  let countQuery = supabase
    .from("links")
    .select("id", { count: "exact", head: true });

  countQuery = applySearchFilter(countQuery, orFilter);
  countQuery = applyTagIdFilter(countQuery, linkIdsForTagFilter);

  let dataQuery = supabase.from("links").select(linkSelect);
  dataQuery = applySearchFilter(dataQuery, orFilter);
  dataQuery = applyTagIdFilter(dataQuery, linkIdsForTagFilter);

  if (afterCursor) {
    dataQuery = dataQuery
      .or(postgrestKeysetAfterFilter(afterCursor))
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(0, fetchLimit - 1);
  } else if (beforeCursor) {
    dataQuery = dataQuery
      .or(postgrestKeysetBeforeFilter(beforeCursor))
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(0, fetchLimit - 1);
  } else {
    const provisionalPage = Math.max(1, requestedPage);
    const provisionalFrom = (provisionalPage - 1) * pageSize;
    const provisionalTo = provisionalFrom + fetchLimit - 1;

    dataQuery = dataQuery
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(provisionalFrom, provisionalTo);
  }

  const [{ count, error: countError }, { data, error: dataError }] =
    await Promise.all([countQuery, dataQuery]);

  if (countError) {
    throw new Error(countError.message);
  }
  if (dataError) {
    throw new Error(dataError.message);
  }

  const totalCount = count ?? 0;
  const totalPages = getTotalPages(totalCount, pageSize);
  const paginationMode = shouldUseCursorPagination(totalPages)
    ? "cursor"
    : "offset";

  let rows = (data ?? []) as LinkQueryRow[];
  if (beforeCursor) {
    rows = rows.toReversed();
  }

  const hasNextPage = rows.length > pageSize;
  rows = rows.slice(0, pageSize);
  const items = mapLinkRows(rows);

  let page: number | null = null;
  if (!cursorActive) {
    const provisionalPage = Math.max(1, requestedPage);
    page = Math.min(provisionalPage, Math.max(1, totalPages));
    if (page !== provisionalPage && totalCount > 0) {
      const from = (page - 1) * pageSize;
      let refetchQuery = supabase
        .from("links")
        .select(linkSelect)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .range(from, from + pageSize - 1);
      refetchQuery = applySearchFilter(refetchQuery, orFilter);
      refetchQuery = applyTagIdFilter(refetchQuery, linkIdsForTagFilter);
      const { data: refetched, error: refetchError } = await refetchQuery;
      if (refetchError) {
        throw new Error(refetchError.message);
      }
      rows = (refetched ?? []) as LinkQueryRow[];
      const refetchedItems = mapLinkRows(rows);
      const refetchedCursors =
        refetchedItems.length > 0
          ? {
              first: linksPageCursorFromItem(refetchedItems[0]!),
              last: linksPageCursorFromItem(
                refetchedItems[refetchedItems.length - 1]!,
              ),
            }
          : null;

      return {
        items: refetchedItems,
        totalCount,
        page,
        pageSize,
        totalPages,
        searchQuery,
        tagFilterIds,
        paginationMode,
        hasPrevPage: page > 1,
        hasNextPage: page < totalPages,
        pageCursors: refetchedCursors,
      };
    }
  }

  const pageCursors =
    items.length > 0
      ? {
          first: linksPageCursorFromItem(items[0]!),
          last: linksPageCursorFromItem(items[items.length - 1]!),
        }
      : null;

  const hasPrevPage = cursorActive ? true : page !== null && page > 1;

  return {
    items,
    totalCount,
    page,
    pageSize,
    totalPages,
    searchQuery,
    tagFilterIds,
    paginationMode,
    hasPrevPage,
    hasNextPage,
    pageCursors,
  };
}

/** Tamanho de cada lote buscado no Supabase (limite padrão do PostgREST). */
const EXPORT_BATCH_SIZE = 1000;

export class LinksExportTooLargeError extends Error {
  constructor(
    readonly totalCount: number,
    readonly maxRows: number,
  ) {
    super(
      `A exportação tem ${totalCount} links; o máximo por arquivo é ${maxRows}. Refine a busca ou o filtro de tag.`,
    );
  }
}

/**
 * Todos os links que a página Links mostraria com a mesma busca e o mesmo
 * filtro de tag (sem paginação), do mais recente para o mais antigo.
 */
export async function listLinksForExport(options: {
  q?: string;
  tagIds?: string[];
  maxRows: number;
}): Promise<LinkListItem[]> {
  const searchQuery = options.q?.trim() ?? "";
  const tagFilterIds = [...new Set(options.tagIds ?? [])];
  const supabase = await createClient();

  let linkIdsForTagFilter: string[] | null = null;
  if (tagFilterIds.length > 0) {
    linkIdsForTagFilter = await findLinkIdsByTagIds(supabase, tagFilterIds);
    if (linkIdsForTagFilter.length === 0) return [];
  }

  const tagLinkIds = searchQuery
    ? await findLinkIdsByTagName(supabase, escapeIlikePattern(searchQuery))
    : [];
  const orFilter = buildSearchOrFilter(searchQuery, tagLinkIds);

  let countQuery = supabase
    .from("links")
    .select("id", { count: "exact", head: true });
  countQuery = applySearchFilter(countQuery, orFilter);
  countQuery = applyTagIdFilter(countQuery, linkIdsForTagFilter);
  const { count, error: countError } = await countQuery;
  if (countError) throw new Error(countError.message);

  const totalCount = count ?? 0;
  if (totalCount > options.maxRows) {
    throw new LinksExportTooLargeError(totalCount, options.maxRows);
  }

  const items: LinkListItem[] = [];
  for (let from = 0; from < totalCount; from += EXPORT_BATCH_SIZE) {
    let batchQuery = supabase
      .from("links")
      .select(linkSelect)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, from + EXPORT_BATCH_SIZE - 1);
    batchQuery = applySearchFilter(batchQuery, orFilter);
    batchQuery = applyTagIdFilter(batchQuery, linkIdsForTagFilter);

    const { data, error } = await batchQuery;
    if (error) throw new Error(error.message);

    const rows = (data ?? []) as LinkQueryRow[];
    items.push(...mapLinkRows(rows));
    if (rows.length < EXPORT_BATCH_SIZE) break;
  }

  return items;
}

/** @deprecated Preferir listLinksPage para listagens paginadas. */
export async function listLinks(): Promise<LinkListItem[]> {
  const result = await listLinksPage({ page: 1, pageSize: 10_000 });
  return result.items;
}
