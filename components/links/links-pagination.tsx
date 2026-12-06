"use client";

import { useMemo } from "react";
import { getVisiblePageNumbers } from "@/lib/links/pagination";
import { cn } from "@/lib/utils";

type LinksPaginationProps = {
  page: number;
  totalPages: number;
  buildPageHref: (page: number) => string;
};

const navButtonClass =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 disabled:pointer-events-none disabled:opacity-40 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800";

export function LinksPagination({
  page,
  totalPages,
  buildPageHref,
}: LinksPaginationProps) {
  const visiblePages = useMemo(
    () => getVisiblePageNumbers(page, totalPages),
    [page, totalPages],
  );

  if (totalPages <= 1) return null;

  return (
    <nav
      className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      aria-label="Paginação da listagem"
    >
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Página{" "}
        <span className="font-medium text-zinc-900 dark:text-zinc-100">
          {page}
        </span>{" "}
        de{" "}
        <span className="font-medium text-zinc-900 dark:text-zinc-100">
          {totalPages}
        </span>
      </p>

      <ul className="flex flex-wrap items-center gap-1.5">
        <li>
          <a
            href={buildPageHref(Math.max(1, page - 1))}
            aria-disabled={page <= 1}
            className={cn(
              navButtonClass,
              page <= 1 && "pointer-events-none opacity-40",
            )}
            aria-label="Página anterior"
          >
            Anterior
          </a>
        </li>

        {visiblePages.map((item, index) =>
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
                href={buildPageHref(item)}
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
        )}

        <li>
          <a
            href={buildPageHref(Math.min(totalPages, page + 1))}
            aria-disabled={page >= totalPages}
            className={cn(
              navButtonClass,
              page >= totalPages && "pointer-events-none opacity-40",
            )}
            aria-label="Próxima página"
          >
            Próxima
          </a>
        </li>
      </ul>
    </nav>
  );
}
