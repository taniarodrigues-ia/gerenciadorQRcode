import { redirect } from "next/navigation";
import { LinksPageShell } from "@/components/links/links-page-shell";
import { listLinksPage } from "@/lib/links/list-links";
import {
  filterKnownTagIds,
  parseTagFilterParams,
} from "@/lib/links/parse-tag-filter";
import { decodeLinksPageCursor } from "@/lib/links/pagination-cursor";
import { parseLinksPageParam } from "@/lib/links/pagination";
import { listTags } from "@/lib/tags/list-tags";
import { getShortLinkPrefix } from "@/lib/utils";

export const metadata = {
  title: "Links criados | QR Link Manager",
  description: "Lista de links curtos cadastrados para QR Code.",
};

export default async function LinksPage({
  searchParams,
}: {
  searchParams: Promise<{
    criar?: string;
    page?: string;
    q?: string;
    after?: string;
    before?: string;
    tag?: string | string[];
  }>;
}) {
  const params = await searchParams;

  if (params.criar === "1") {
    redirect("/links/new");
  }

  const page = parseLinksPageParam(params.page);
  const searchQuery = params.q?.trim() ?? "";
  const decodedAfter = params.after
    ? decodeLinksPageCursor(params.after)
    : null;
  const decodedBefore = params.before
    ? decodeLinksPageCursor(params.before)
    : null;
  const after = decodedAfter ?? undefined;
  const before = decodedAfter ? undefined : (decodedBefore ?? undefined);

  const tags = await listTags();
  const tagFilterIds = filterKnownTagIds(
    parseTagFilterParams(params.tag),
    tags,
  );

  const linksPage = await listLinksPage({
    page,
    q: searchQuery,
    after,
    before,
    tagIds: tagFilterIds,
  });

  const totalLabel =
    linksPage.totalCount === 1
      ? "1 link no total"
      : `${linksPage.totalCount} links no total`;

  return (
    <LinksPageShell
      links={linksPage.items}
      tags={tags}
      shortLinkPrefix={getShortLinkPrefix()}
      totalLabel={totalLabel}
      pagination={{
        page: linksPage.page,
        pageSize: linksPage.pageSize,
        totalCount: linksPage.totalCount,
        totalPages: linksPage.totalPages,
        paginationMode: linksPage.paginationMode,
        hasPrevPage: linksPage.hasPrevPage,
        hasNextPage: linksPage.hasNextPage,
        pageCursors: linksPage.pageCursors,
      }}
      searchQuery={linksPage.searchQuery}
      tagFilterIds={linksPage.tagFilterIds}
    />
  );
}
