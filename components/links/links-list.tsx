"use client";

import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { EditLinkButton } from "@/components/links/create-link-dialog";
import { DeleteLinkButton } from "@/components/links/delete-link-dialog";
import { DuplicateLinkButton } from "@/components/links/duplicate-link-dialog";
import { LinksDesktopTable } from "@/components/links/links-desktop-table";
import { LinkQrCodeButton } from "@/components/links/link-qr-dialog";
import { LinksPagination } from "@/components/links/links-pagination";
import { LinksTagFilter } from "@/components/links/links-tag-filter";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LinksListViewToggle } from "@/components/links/links-list-view-toggle";
import { LinksBulkActionsBar } from "@/components/links/links-bulk-actions";
import {
  LinkSelectAllCheckbox,
  LinkSelectCheckbox,
} from "@/components/links/link-select-checkbox";
import { useLinksSelection } from "@/components/links/links-selection-context";
import { buildLinksListHref } from "@/lib/links/links-list-url";
import {
  loadLinksListView,
  saveLinksListView,
  type LinksListViewMode,
} from "@/lib/links/links-list-view";
import {
  formatLinkDateTime,
  getExpirationDisplay,
  getLinkExpirationStatus,
} from "@/lib/links/link-status";
import type { LinkListItem } from "@/lib/links/list-links";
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

const cardTileButtonClass =
  "links-elevated-surface links-elevated-accent links-elevated-tile flex !h-auto min-h-[3.25rem] flex-1 flex-col items-center justify-center gap-1 rounded-lg py-1.5 pl-2 pr-1.5 text-[11px] font-normal hover:bg-zinc-50 dark:text-zinc-100 dark:hover:bg-zinc-800 [&_svg]:h-3.5 [&_svg]:w-3.5";

const cardFieldLabelClass =
  "text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400";

function getCardExpirationText(expiresAt: string | null): string {
  const status = getLinkExpirationStatus(expiresAt);
  if (status === "none") return "Sem expiração";
  if (status === "expired") return "Expirado";
  return `Expira em ${formatLinkDateTime(expiresAt!)}`;
}

function LinkCardFooter({
  link,
  shortUrl,
  displayTitle,
}: {
  link: LinkListItem;
  shortUrl: string;
  displayTitle: string;
}) {
  return (
    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
      <LinkQrCodeButton
        displayTitle={displayTitle}
        shortUrl={shortUrl}
        shortLabel
        tile
        className={cn(cardTileButtonClass, "text-zinc-800")}
      />
      <EditLinkButton
        link={link}
        tile
        className={cn(cardTileButtonClass, "gap-1.5 text-zinc-800")}
      />
      <DuplicateLinkButton link={link} tile className={cardTileButtonClass} />
      <DeleteLinkButton link={link} tile className={cardTileButtonClass} />
    </div>
  );
}

const urlLinkClass =
  "font-mono text-xs leading-snug text-zinc-700 underline-offset-2 hover:underline dark:text-zinc-300";

function ExternalUrlLink({
  href,
  children,
  className,
  truncate = false,
}: {
  href: string;
  children: string;
  className?: string;
  truncate?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        urlLinkClass,
        truncate
          ? "block truncate"
          : "inline-block max-w-none whitespace-nowrap",
        className,
      )}
      title={children}
    >
      {children}
    </a>
  );
}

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
      <Label
        htmlFor={inputId}
        className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
      >
        Buscar Links
      </Label>
      <Input
        id={inputId}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Ex.: título, slug, destino, tag, sem expiração, 06/12/2026"
        aria-label="Buscar Links"
        autoComplete="off"
        spellCheck={false}
        className="h-10 w-full"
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
      className="text-sm text-zinc-500 dark:text-zinc-400"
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
      <span className="text-sm text-zinc-600 dark:text-zinc-400">
        Selecionar todos desta página
      </span>
    </div>
  );
}

function LinksGridCards({ rows }: { rows: LinkRowModel[] }) {
  const { isSelected, toggle } = useLinksSelection();

  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {rows.map(({ link, shortUrl, displayTitle }) => {
        const primaryTag = link.tags[0];
        const expirationText = getCardExpirationText(link.expiresAt);
        const expirationTone = getExpirationDisplay(link.expiresAt).tone;
        const selected = isSelected(link.id);

        return (
          <li
            key={link.id}
            className={cn(
              "links-elevated-surface links-elevated-accent links-elevated-card flex min-w-0 flex-col rounded-xl p-4",
              selected && "ring-2 ring-zinc-900/15 dark:ring-zinc-100/20",
            )}
          >
            <header className="flex min-w-0 gap-2">
              <LinkSelectCheckbox
                checked={selected}
                onChange={() => toggle(link.id)}
                label={`Selecionar ${displayTitle}`}
                className="pt-0.5"
              />
              <div className="min-w-0 flex-1">
                <h3
                  className="line-clamp-2 text-base font-bold leading-snug text-zinc-900 dark:text-zinc-50"
                  title={displayTitle}
                >
                  {displayTitle}
                </h3>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  Criado em {formatLinkDateTime(link.createdAt)}
                </p>
              </div>
            </header>

            <section
              className="mt-3 rounded-lg border border-zinc-200/60 bg-zinc-100/90 p-3 shadow-inner dark:border-zinc-700/50 dark:bg-zinc-800/60"
              aria-label="Links do QR Code"
            >
              <div className="min-w-0">
                <p className={cardFieldLabelClass}>Link curto</p>
                <a
                  href={shortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={shortUrl}
                  className="mt-1 block break-all font-mono text-xs leading-relaxed text-zinc-800 hover:underline dark:text-zinc-200"
                >
                  {shortUrl}
                </a>
              </div>

              <hr className="my-3 border-zinc-300/70 dark:border-zinc-600/80" />

              <div className="min-w-0">
                <p className={cardFieldLabelClass}>Destino</p>
                <ExternalUrlLink
                  href={link.destinationUrl}
                  truncate
                  className="mt-1 break-all text-zinc-800 dark:text-zinc-200"
                >
                  {link.destinationUrl}
                </ExternalUrlLink>
              </div>
            </section>

            <div className="mt-3 flex min-w-0 items-center justify-between gap-2">
              {primaryTag ? (
                <span
                  className="inline-flex max-w-[55%] truncate rounded-full bg-zinc-200/80 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200"
                  title={link.tags.map((tag) => tag.name).join(", ")}
                >
                  {link.tags.length > 1
                    ? `${primaryTag.name} +${link.tags.length - 1}`
                    : primaryTag.name}
                </span>
              ) : (
                <span className="text-xs text-zinc-400 dark:text-zinc-500">
                  Sem tag
                </span>
              )}
              <p
                className={cn(
                  "min-w-0 flex-1 text-right text-xs leading-snug text-zinc-500 dark:text-zinc-400",
                  expirationTone === "danger" &&
                    "text-red-600 dark:text-red-400",
                  expirationTone === "warning" &&
                    "text-amber-800 dark:text-amber-200",
                )}
                title={expirationText}
              >
                {expirationText}
              </p>
            </div>

            <footer className="mt-3">
              <LinkCardFooter
                link={link}
                shortUrl={shortUrl}
                displayTitle={displayTitle}
              />
            </footer>
          </li>
        );
      })}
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
      <section
        className="mb-4 space-y-2"
        aria-label="Buscar links e filtrar por tag"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:gap-4">
          <LinksSearchField
            value={draftSearchQuery}
            onChange={setDraftSearchQuery}
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-3">
            <LinksListViewToggle value={viewMode} onChange={setViewMode} />
            <div className="w-full shrink-0 sm:w-72 lg:w-80">
              <LinksTagFilter
                tags={tags}
                value={committedTagFilterIds}
                onChange={handleTagFilterChange}
              />
            </div>
          </div>
        </div>
        <LinksListFiltersStatus message={searchStatusMessage} />
      </section>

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
