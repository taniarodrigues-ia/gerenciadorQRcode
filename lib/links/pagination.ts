export const LINKS_PAGE_SIZE = 25;

export function parseLinksPageParam(raw: string | undefined): number {
  const parsed = Number.parseInt(raw ?? "1", 10);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return parsed;
}

export function getTotalPages(
  totalCount: number,
  pageSize = LINKS_PAGE_SIZE,
): number {
  if (totalCount <= 0) return 1;
  return Math.ceil(totalCount / pageSize);
}

/** Janela de números para a UI (ex.: 1 … 4 5 6 … 20). */
export function getVisiblePageNumbers(
  currentPage: number,
  totalPages: number,
): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set<number>([
    1,
    totalPages,
    currentPage,
    currentPage - 1,
    currentPage + 1,
    2,
    totalPages - 1,
  ]);

  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= totalPages)
    .toSorted((a, b) => a - b);

  const result: Array<number | "ellipsis"> = [];
  for (let index = 0; index < sorted.length; index++) {
    const page = sorted[index]!;
    const previous = sorted[index - 1];
    if (previous !== undefined && page - previous > 1) {
      result.push("ellipsis");
    }
    result.push(page);
  }

  return result;
}
