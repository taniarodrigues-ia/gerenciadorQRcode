export function buildLinksListHref(options: {
  page?: number;
  q?: string;
  criar?: boolean;
}): string {
  const params = new URLSearchParams();

  if (options.page && options.page > 1) {
    params.set("page", String(options.page));
  }

  const query = options.q?.trim();
  if (query) {
    params.set("q", query);
  }

  if (options.criar) {
    params.set("criar", "1");
  }

  const serialized = params.toString();
  return serialized ? `/links?${serialized}` : "/links";
}
