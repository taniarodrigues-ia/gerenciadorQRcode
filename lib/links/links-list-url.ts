import type { LinksPageCursor } from "@/lib/links/pagination-cursor";
import { encodeLinksPageCursor } from "@/lib/links/pagination-cursor";

export function buildLinksListHref(options: {
  page?: number;
  q?: string;
  tagIds?: string[];
  criar?: boolean;
  after?: LinksPageCursor | null;
  before?: LinksPageCursor | null;
}): string {
  const params = new URLSearchParams();

  if (options.after) {
    params.set("after", encodeLinksPageCursor(options.after));
  } else if (options.before) {
    params.set("before", encodeLinksPageCursor(options.before));
  } else if (options.page && options.page > 1) {
    params.set("page", String(options.page));
  }

  const query = options.q?.trim();
  if (query) {
    params.set("q", query);
  }

  if (options.tagIds?.length) {
    for (const tagId of options.tagIds) {
      const trimmed = tagId.trim();
      if (trimmed) {
        params.append("tag", trimmed);
      }
    }
  }

  if (options.criar) {
    params.set("criar", "1");
  }

  const serialized = params.toString();
  return serialized ? `/links?${serialized}` : "/links";
}
