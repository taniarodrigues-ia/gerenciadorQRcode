"use client";

import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { EditLinkButton } from "@/components/links/create-link-dialog";
import { LinksDesktopTable } from "@/components/links/links-desktop-table";
import { LinkQrCodeButton } from "@/components/links/link-qr-dialog";
import { LinksPagination } from "@/components/links/links-pagination";
import { LinksTagFilter } from "@/components/links/links-tag-filter";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buildLinksListHref } from "@/lib/links/links-list-url";
import {
  formatLinkDateTime,
  getExpirationDisplay,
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

const cardRowActionsClass = "flex flex-wrap items-center justify-end gap-2";

function LinkRowActions({
  link,
  shortUrl,
  displayTitle,
}: {
  link: LinkListItem;
  shortUrl: string;
  displayTitle: string;
}) {
  return (
    <div className={cardRowActionsClass}>
      <LinkQrCodeButton displayTitle={displayTitle} shortUrl={shortUrl} />
      <EditLinkButton link={link} />
    </div>
  );
}

const urlLinkClass =
  "font-mono text-[13px] leading-snug text-zinc-600 underline-offset-2 hover:underline dark:text-zinc-400";

function ExpirationPill({ expiresAt }: { expiresAt: string | null }) {
  const { label, tone } = getExpirationDisplay(expiresAt);

  return (
    <span
      className={cn(
        "inline-flex max-w-full rounded-full px-2.5 py-1 text-xs font-medium leading-snug",
        tone === "neutral" &&
          "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
        tone === "warning" &&
          "bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-100",
        tone === "danger" &&
          "bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-200",
      )}
    >
      {label}
    </span>
  );
}

function TagsCell({
  tags,
  variant = "card",
}: {
  tags: LinkListItem["tags"];
  variant?: "card";
}) {
  if (tags.length === 0) {
    return <span className="text-zinc-400 dark:text-zinc-500">—</span>;
  }

  if (variant === "card") {
    return (
      <ul className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <li key={tag.id}>
            <span className="inline-flex max-w-full truncate rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200">
              {tag.name}
            </span>
          </li>
        ))}
      </ul>
    );
  }

  return null;
}

function ExternalUrlLink({
  href,
  children,
  className,
}: {
  href: string;
  children: string;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(urlLinkClass, "whitespace-nowrap", className)}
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

function LinksMobileCards({ rows }: { rows: LinkRowModel[] }) {
  return (
    <ul className="flex flex-col gap-3 lg:hidden">
      {rows.map(({ link, shortUrl, displayTitle }) => (
        <li
          key={link.id}
          className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="min-w-0 flex-1 break-words text-base font-bold text-zinc-900 dark:text-zinc-100">
              {displayTitle}
            </p>
            <LinkRowActions
              link={link}
              shortUrl={shortUrl}
              displayTitle={displayTitle}
            />
          </div>

          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
                Link curto
              </dt>
              <dd className="mt-1 min-w-0 overflow-x-auto">
                <ExternalUrlLink
                  href={shortUrl}
                  className="inline-block max-w-none"
                >
                  {shortUrl}
                </ExternalUrlLink>
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
                Destino
              </dt>
              <dd className="mt-1 min-w-0 overflow-x-auto">
                <ExternalUrlLink
                  href={link.destinationUrl}
                  className="inline-block max-w-none"
                >
                  {link.destinationUrl}
                </ExternalUrlLink>
              </dd>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
                  Tags
                </dt>
                <dd className="mt-1">
                  <TagsCell tags={link.tags} />
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
                  Expiração
                </dt>
                <dd className="mt-1">
                  <ExpirationPill expiresAt={link.expiresAt} />
                </dd>
              </div>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
                Criado em
              </dt>
              <dd className="mt-1 text-zinc-600 dark:text-zinc-400">
                {formatLinkDateTime(link.createdAt)}
              </dd>
            </div>
          </dl>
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
  const [draftSearchQuery, setDraftSearchQuery] =
    useState(committedSearchQuery);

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
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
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
      </section>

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
          <LinksMobileCards rows={rows} />
          <LinksDesktopTable rows={rows} />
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
