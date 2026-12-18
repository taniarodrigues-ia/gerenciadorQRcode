"use client";

import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LinksDesktopTable } from "@/components/links/links-desktop-table";
import { LinkGridCard } from "@/components/links/link-grid-card";
import { LinksPagination } from "@/components/links/links-pagination";
import { LinksTagFilter } from "@/components/links/links-tag-filter";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LinksListViewToggle } from "@/components/links/links-list-view-toggle";
import { ImportLinksButton } from "@/components/links/import-links-button";
import { ExportLinksButton } from "@/components/links/export-links-button";
import { LinksBulkActionsBar } from "@/components/links/links-bulk-actions";
import { LinkSelectAllCheckbox } from "@/components/links/link-select-checkbox";
import { useLinksSelection } from "@/components/links/links-selection-context";
import { buildLinksListHref } from "@/lib/links/links-list-url";
import {
  loadLinksListView,
  saveLinksListView,
  type LinksListViewMode,
} from "@/lib/links/links-list-view";
import type { LinkListItem } from "@/lib/links/list-links";
import { elevatedAccentCardClassName } from "@/lib/hover-surfaces";
import { cn } from "@/lib/utils";

type LinksListProps = {
  links: LinkListItem[];
  shortLinkPrefix: string;
  emptyAction?: ReactNode;
  pagination: {
    page: number | null;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    paginationMode: "offset" | "cursor";
    hasPrevPage: boolean;
    hasNextPage: boolean;
    pageCursors: {
      first: { createdAt: string; id: string };
      last: { createdAt: string; id: string };
    } | null;
  };
  searchQuery: string;
  tagFilterIds: string[];
  tags: { id: string; name: string }[];
  openCreateDialog?: boolean;
};

type LinkRowModel = {
  link: LinkListItem;
  shortUrl: string;
  displayTitle: string;
};

function mapLinkRows(
  links: LinkListItem[],
  shortLinkPrefix: string,
): LinkRowModel[] {
  return links.map((link) => ({
    link,
    shortUrl: `${shortLinkPrefix}${link.slug}`,
    displayTitle: link.title?.trim() || link.slug,
  }));
}

function LinksSearchField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const inputId = useId();

  return (
    <div className="min-w-0 flex-1 space-y-2">
      <Label htmlFor={inputId}>Buscar Links</Label>
      <Input
        id={inputId}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Ex.: título, slug, destino, tag, sem expiração, 06/12/2026"
        aria-label="Buscar Links"
        autoComplete="off"
        spellCheck={false}
        className="h-10 w-full bg-background"
      />
    </div>
  );
}

function LinksListFiltersStatus({ message }: { message: string }) {
  const statusId = useId();

  return (
    <p
      id={statusId}
      role="status"
      aria-live="polite"
      className="text-sm text-muted-foreground"
    >
      {message}
    </p>
  );
}

function LinksPageSelectAll({ linkIds }: { linkIds: string[] }) {
  const { setMany, selectedIds } = useLinksSelection();

  const selectedOnPage = linkIds.filter((id) => selectedIds.has(id)).length;
  const allSelected = linkIds.length > 0 && selectedOnPage === linkIds.length;
  const someSelected = selectedOnPage > 0 && !allSelected;

  if (linkIds.length === 0) return null;

  return (
    <div className="mb-3 flex items-center gap-2">
      <LinkSelectAllCheckbox
        linkIds={linkIds}
        checked={allSelected}
        indeterminate={someSelected}
        onToggleAll={(selected) => setMany(linkIds, selected)}
      />
      <span className="text-sm text-muted-foreground">
        Selecionar todos desta página
      </span>
    </div>
  );
}

function LinksGridCards({ rows }: { rows: LinkRowModel[] }) {
  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {rows.map((row) => (
        <li key={row.link.id} className="min-w-0">
          <LinkGridCard {...row} />
        </li>
      ))}
    </ul>
  );
}

export function LinksList({
  links,
  shortLinkPrefix,
  emptyAction,
  pagination,
  searchQuery: committedSearchQuery,
  tagFilterIds: committedTagFilterIds,
  tags,
  openCreateDialog = false,
}: LinksListProps) {
  const router = useRouter();
  const { clear: clearSelection } = useLinksSelection();
  const [draftSearchQuery, setDraftSearchQuery] =
    useState(committedSearchQuery);
  const [viewMode, setViewMode] = useState<LinksListViewMode>("table");
  const [viewHydrated, setViewHydrated] = useState(false);

  useEffect(() => {
    clearSelection();
  }, [
    pagination.page,
    committedSearchQuery,
    committedTagFilterIds,
    clearSelection,
  ]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- preferência no localStorage
    setViewMode(loadLinksListView());
    setViewHydrated(true);
  }, []);

  useEffect(() => {
    if (!viewHydrated) return;
    saveLinksListView(viewMode);
  }, [viewMode, viewHydrated]);

  const activeTagNames = useMemo(
    () =>
      committedTagFilterIds
        .map((id) => tags.find((tag) => tag.id === id)?.name)
        .filter((name): name is string => Boolean(name))
        .toSorted((a, b) => a.localeCompare(b, "pt-BR")),
    [committedTagFilterIds, tags],
  );

  useEffect(() => {
    const normalizedDraft = draftSearchQuery.trim();
    const normalizedCommitted = committedSearchQuery.trim();
    if (normalizedDraft === normalizedCommitted) return;

    const timeoutId = window.setTimeout(() => {
      router.replace(
        buildLinksListHref({
          page: 1,
          q: normalizedDraft,
          tagIds: committedTagFilterIds,
          criar: openCreateDialog,
        }),
      );
    }, 350);

    return () => window.clearTimeout(timeoutId);
  }, [
    draftSearchQuery,
    committedSearchQuery,
    committedTagFilterIds,
    router,
    openCreateDialog,
  ]);

  const handleTagFilterChange = (tagIds: string[]) => {
    router.replace(
      buildLinksListHref({
        page: 1,
        q: committedSearchQuery,
        tagIds,
        criar: openCreateDialog,
      }),
    );
  };

  const rows = useMemo(
    () => mapLinkRows(links, shortLinkPrefix),
    [links, shortLinkPrefix],
  );

  const rangeStart =
    pagination.page !== null && pagination.totalCount > 0
      ? (pagination.page - 1) * pagination.pageSize + 1
      : null;
  const rangeEnd =
    pagination.page !== null && pagination.totalCount > 0
      ? Math.min(pagination.page * pagination.pageSize, pagination.totalCount)
      : null;

  const rangeLabel =
    rangeStart !== null && rangeEnd !== null
      ? `${rangeStart}–${rangeEnd}`
      : `${rows.length} nesta visualização`;

  const tagFilterNote =
    activeTagNames.length > 0
      ? ` Tags: ${activeTagNames.map((name) => `“${name}”`).join(", ")} (qualquer uma).`
      : "";

  const searchStatusMessage =
    committedSearchQuery.trim().length > 0 || activeTagNames.length > 0
      ? pagination.totalCount === 0
        ? `Nenhum link encontrado.${tagFilterNote}`
        : `Encontrados ${pagination.totalCount} links. Nesta página: ${rangeLabel}.${tagFilterNote}`
      : pagination.totalCount === 0
        ? "Nenhum link cadastrado."
        : pagination.page === null
          ? `Total de ${pagination.totalCount} links (${pagination.totalPages} páginas). ${rangeLabel}. Buscar links consulta título, slug, destino, tags, data de criação (dd/mm/aaaa) e “sem expiração”. Use o filtro por tag para restringir por etiqueta cadastrada.`
          : `Mostrando ${rangeLabel} de ${pagination.totalCount} links (${pagination.totalPages} páginas). Buscar links consulta título, slug, destino, tags, data de criação (dd/mm/aaaa) e “sem expiração”.`;

  if (
    pagination.totalCount === 0 &&
    !committedSearchQuery.trim() &&
    committedTagFilterIds.length === 0
  ) {
    return (
      <section className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 px-6 py-14 text-center dark:border-zinc-700 dark:bg-zinc-900/30">
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Nenhum link cadastrado ainda
        </p>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Crie o primeiro link curto para usar no QR Code.
        </p>
        {emptyAction ? (
          <div className="mt-6 flex justify-center">{emptyAction}</div>
        ) : null}
      </section>
    );
  }

  return (
    <div className="min-w-0">
      <Card
        className={cn(
          elevatedAccentCardClassName(),
          "relative z-20 mb-4 ring-0 !overflow-visible [--card-spacing:--spacing(6)]",
        )}
        aria-label="Buscar links e filtrar por tag"
      >
        <CardContent className="space-y-4 overflow-visible">
          <div className="flex flex-wrap items-end justify-end gap-3">
            <ImportLinksButton />
            <ExportLinksButton
              searchQuery={committedSearchQuery}
              tagFilterIds={committedTagFilterIds}
              tags={tags}
              totalCount={pagination.totalCount}
            />
            <LinksListViewToggle value={viewMode} onChange={setViewMode} />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <LinksSearchField
              value={draftSearchQuery}
              onChange={setDraftSearchQuery}
            />
            <div className="w-full shrink-0 sm:w-72 lg:w-80">
              <LinksTagFilter
                tags={tags}
                value={committedTagFilterIds}
                onChange={handleTagFilterChange}
              />
            </div>
          </div>
          <LinksListFiltersStatus message={searchStatusMessage} />
        </CardContent>
      </Card>

      <LinksBulkActionsBar tags={tags} />

      {rows.length === 0 ? (
        <section className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 px-6 py-12 text-center dark:border-zinc-700 dark:bg-zinc-900/30">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Nenhum link encontrado
          </p>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            {committedSearchQuery.trim()
              ? `Não há resultados para “${committedSearchQuery.trim()}”.`
              : activeTagNames.length > 0
                ? `Nenhum link com as tags selecionadas.`
                : "Ajuste a busca ou o filtro de tag."}{" "}
            Tente outro termo ou limpe os filtros.
          </p>
          <a
            href={buildLinksListHref({ criar: openCreateDialog })}
            className="mt-4 inline-block text-sm font-medium text-zinc-900 underline underline-offset-2 dark:text-zinc-100"
          >
            Limpar busca e filtros
          </a>
        </section>
      ) : (
        <>
          {viewMode === "grid" ? (
            <>
              <LinksPageSelectAll linkIds={rows.map((row) => row.link.id)} />
              <LinksGridCards rows={rows} />
            </>
          ) : (
            <LinksDesktopTable rows={rows} />
          )}
          <LinksPagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            paginationMode={pagination.paginationMode}
            hasPrevPage={pagination.hasPrevPage}
            hasNextPage={pagination.hasNextPage}
            pageCursors={pagination.pageCursors}
            searchQuery={committedSearchQuery}
            tagFilterIds={committedTagFilterIds}
            openCreateDialog={openCreateDialog}
          />
        </>
      )}
    </div>
  );
}
