"use client";

import { useMemo } from "react";
import { buildLinksListHref } from "@/lib/links/links-list-url";
import type { LinksPageCursor } from "@/lib/links/pagination-cursor";
import {
  LINKS_PAGE_SIZE,
  MAX_OFFSET_PAGE,
  getVisiblePageNumbers,
} from "@/lib/links/pagination";
import { cn } from "@/lib/utils";

type LinksPaginationProps = {
  page: number | null;
  totalPages: number;
  paginationMode: "offset" | "cursor";
  hasPrevPage: boolean;
  hasNextPage: boolean;
  pageCursors: {
    first: LinksPageCursor;
    last: LinksPageCursor;
  } | null;
  searchQuery: string;
  tagFilterIds?: string[];
  openCreateDialog?: boolean;
};

const navButtonClass =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 disabled:pointer-events-none disabled:opacity-40 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800";

export function LinksPagination({
  page,
  totalPages,
  paginationMode,
  hasPrevPage,
  hasNextPage,
  pageCursors,
  searchQuery,
  tagFilterIds = [],
  openCreateDialog = false,
}: LinksPaginationProps) {
  const visiblePages = useMemo(
    () => getVisiblePageNumbers(page ?? 1, totalPages),
    [page, totalPages],
  );

  const hrefOptions = {
    q: searchQuery,
    tagIds: tagFilterIds,
    criar: openCreateDialog,
  };

  const prevHref =
    page === null && pageCursors
      ? buildLinksListHref({
          ...hrefOptions,
          before: pageCursors.first,
        })
      : page !== null && page > 1
        ? buildLinksListHref({
            ...hrefOptions,
            page: page - 1,
          })
        : null;

  const useCursorForNext =
    paginationMode === "cursor" ||
    (page !== null && page >= MAX_OFFSET_PAGE && hasNextPage);

  const nextHref =
    hasNextPage && pageCursors
      ? useCursorForNext
        ? buildLinksListHref({
            ...hrefOptions,
            after: pageCursors.last,
          })
        : buildLinksListHref({
            ...hrefOptions,
            page: (page ?? 1) + 1,
          })
      : null;

  const firstHref = buildLinksListHref(hrefOptions);

  if (totalPages <= 1) return null;

  return (
    <nav
      className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      aria-label="Paginação da listagem"
    >
      <div className="text-sm text-zinc-600 dark:text-zinc-400">
        {paginationMode === "cursor" && page === null ? (
          <p>
            Navegação por blocos de {LINKS_PAGE_SIZE} links —{" "}
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              {totalPages}
            </span>{" "}
            páginas no total. Use a busca para afunilar ou{" "}
            <a
              href={firstHref}
              className="font-medium text-zinc-900 underline underline-offset-2 dark:text-zinc-100"
            >
              volte ao início
            </a>
            .
          </p>
        ) : (
          <p>
            Página{" "}
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              {page ?? 1}
            </span>{" "}
            de{" "}
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              {totalPages}
            </span>
            {paginationMode === "cursor" ? (
              <span className="text-zinc-500 dark:text-zinc-500">
                {" "}
                (após a página {MAX_OFFSET_PAGE}, use Próxima com cursor)
              </span>
            ) : null}
          </p>
        )}
      </div>

      <ul className="flex flex-wrap items-center gap-1.5">
        {paginationMode === "cursor" && page === null ? (
          <li>
            <a href={firstHref} className={navButtonClass}>
              Início
            </a>
          </li>
        ) : null}

        <li>
          {prevHref && hasPrevPage ? (
            <a
              href={prevHref}
              className={navButtonClass}
              aria-label="Página anterior"
            >
              Anterior
            </a>
          ) : (
            <span
              className={cn(navButtonClass, "pointer-events-none opacity-40")}
              aria-disabled
            >
              Anterior
            </span>
          )}
        </li>

        {paginationMode === "offset" || page !== null
          ? visiblePages.map((item, index) =>
              item === "ellipsis" ? (
                <li
                  key={`ellipsis-${index}`}
                  className="px-1 text-sm text-zinc-400 dark:text-zinc-500"
                  aria-hidden
                >
                  …
                </li>
              ) : (
                <li key={item}>
                  <a
                    href={buildLinksListHref({
                      ...hrefOptions,
                      page: item,
                    })}
                    aria-current={item === page ? "page" : undefined}
                    className={cn(
                      navButtonClass,
                      "min-w-9 px-2",
                      item === page &&
                        "border-zinc-900 bg-zinc-900 text-white hover:bg-zinc-800 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white",
                    )}
                  >
                    {item}
                  </a>
                </li>
              ),
            )
          : null}

        <li>
          {nextHref ? (
            <a
              href={nextHref}
              className={navButtonClass}
              aria-label="Próxima página"
            >
              Próxima
            </a>
          ) : (
            <span
              className={cn(navButtonClass, "pointer-events-none opacity-40")}
              aria-disabled
            >
              Próxima
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
