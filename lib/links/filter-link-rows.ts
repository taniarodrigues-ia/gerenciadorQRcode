import {
  formatLinkDateTime,
  getExpirationDisplay,
} from "@/lib/links/link-status";

export type LinkSearchRow = {
  link: {
    slug: string;
    destinationUrl: string;
    expiresAt: string | null;
    createdAt: string;
    tags: { name: string }[];
  };
  shortUrl: string;
  displayTitle: string;
};

function normalizeSearchText(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function buildLinkSearchHaystack(row: LinkSearchRow): string {
  const tagNames = row.link.tags.map((tag) => tag.name).join(" ");
  const expirationLabel = getExpirationDisplay(row.link.expiresAt).label;

  return normalizeSearchText(
    [
      row.displayTitle,
      row.link.slug,
      row.shortUrl,
      row.link.destinationUrl,
      tagNames,
      expirationLabel,
      formatLinkDateTime(row.link.createdAt),
    ].join(" "),
  );
}

export function linkRowMatchesQuery(
  row: LinkSearchRow,
  rawQuery: string,
): boolean {
  const query = normalizeSearchText(rawQuery.trim());
  if (!query) return true;
  return buildLinkSearchHaystack(row).includes(query);
}
