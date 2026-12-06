"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import { EditLinkButton } from "@/components/links/create-link-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { linkRowMatchesQuery } from "@/lib/links/filter-link-rows";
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
};

/** Mesma grade no cabeçalho e nas linhas para alinhar colunas no desktop. */
const desktopRowGridClass =
  "grid w-full min-w-[68rem] grid-cols-[minmax(7rem,0.95fr)_minmax(19rem,2.4fr)_minmax(13rem,1.85fr)_minmax(3.25rem,0.45fr)_minmax(7.25rem,0.85fr)_minmax(9rem,0.95fr)_auto] items-start gap-x-4";

const headerCellClass =
  "px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500";
const bodyCellClass = "px-4 py-3.5 text-sm text-zinc-700 dark:text-zinc-300";
const urlLinkClass =
  "font-mono text-[13px] leading-snug break-words [overflow-wrap:anywhere] text-zinc-600 underline-offset-2 hover:underline dark:text-zinc-400";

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

function TagsCell({ tags }: { tags: LinkListItem["tags"] }) {
  if (tags.length === 0) {
    return <span className="text-zinc-400 dark:text-zinc-500">—</span>;
  }

  const label = tags.map((tag) => tag.name).join(", ");

  return (
    <span className="break-words text-zinc-700 dark:text-zinc-300">
      {label}
    </span>
  );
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
      className={cn(urlLinkClass, className)}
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

function LinksSearchBar({
  value,
  onChange,
  totalCount,
  visibleCount,
}: {
  value: string;
  onChange: (value: string) => void;
  totalCount: number;
  visibleCount: number;
}) {
  const inputId = useId();
  const statusId = useId();
  const isFiltering = value.trim().length > 0;

  const statusMessage = isFiltering
    ? visibleCount === 0
      ? "Nenhum link corresponde à busca."
      : `Mostrando ${visibleCount} de ${totalCount} links.`
    : `Busca em título, link curto, destino, tags, expiração e data de criação.`;

  return (
    <section className="mb-4 space-y-2" aria-label="Buscar links">
      <Label htmlFor={inputId} className="text-sm font-medium text-zinc-800">
        Buscar
      </Label>
      <Input
        id={inputId}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Ex.: google, vercel.app/r/, sem expiração, 06/12/2026"
        autoComplete="off"
        spellCheck={false}
        aria-describedby={statusId}
        className="max-w-xl"
      />
      <p
        id={statusId}
        role="status"
        aria-live="polite"
        className="text-sm text-zinc-500 dark:text-zinc-400"
      >
        {statusMessage}
      </p>
    </section>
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
            <p className="min-w-0 flex-1 break-words text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {displayTitle}
            </p>
            <EditLinkButton link={link} className="shrink-0" />
          </div>

          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500">
                Link curto
              </dt>
              <dd className="mt-1">
                <ExternalUrlLink href={shortUrl}>{shortUrl}</ExternalUrlLink>
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500">
                Destino
              </dt>
              <dd className="mt-1">
                <ExternalUrlLink href={link.destinationUrl}>
                  {link.destinationUrl}
                </ExternalUrlLink>
              </dd>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500">
                  Tags
                </dt>
                <dd className="mt-1">
                  <TagsCell tags={link.tags} />
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500">
                  Expiração
                </dt>
                <dd className="mt-1">
                  <ExpirationPill expiresAt={link.expiresAt} />
                </dd>
              </div>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500">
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

function LinksDesktopTable({ rows }: { rows: LinkRowModel[] }) {
  return (
    <section className="hidden min-w-0 lg:block" aria-label="Tabela de links">
      <div className="w-full min-w-0 overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <header
          className={cn(
            desktopRowGridClass,
            "border-b border-zinc-100 bg-white dark:border-zinc-800 dark:bg-zinc-900",
          )}
        >
          <div className={headerCellClass}>Título</div>
          <div className={headerCellClass}>Link curto</div>
          <div className={headerCellClass}>Destino</div>
          <div className={headerCellClass}>Tags</div>
          <div className={headerCellClass}>Expiração</div>
          <div className={cn(headerCellClass, "whitespace-nowrap")}>
            Criado em
          </div>
          <div className={cn(headerCellClass, "pr-4 text-right")}>Ações</div>
        </header>

        <ul className="m-0 list-none p-0">
          {rows.map(({ link, shortUrl, displayTitle }) => (
            <li
              key={link.id}
              className={cn(
                desktopRowGridClass,
                "group border-t border-zinc-100 transition-colors hover:bg-zinc-50/80 dark:border-zinc-800 dark:hover:bg-zinc-800/40",
              )}
            >
              <div
                className={cn(
                  bodyCellClass,
                  "break-words font-semibold text-zinc-900 dark:text-zinc-100",
                )}
              >
                {displayTitle}
              </div>
              <div className={bodyCellClass}>
                <ExternalUrlLink href={shortUrl}>{shortUrl}</ExternalUrlLink>
              </div>
              <div className={bodyCellClass}>
                <ExternalUrlLink href={link.destinationUrl}>
                  {link.destinationUrl}
                </ExternalUrlLink>
              </div>
              <div className={bodyCellClass}>
                <TagsCell tags={link.tags} />
              </div>
              <div className={bodyCellClass}>
                <ExpirationPill expiresAt={link.expiresAt} />
              </div>
              <div
                className={cn(
                  bodyCellClass,
                  "whitespace-nowrap text-zinc-600 dark:text-zinc-400",
                )}
              >
                {formatLinkDateTime(link.createdAt)}
              </div>
              <div
                className={cn(
                  bodyCellClass,
                  "sticky right-0 pr-4 text-right",
                  "bg-white group-hover:bg-zinc-50/80 dark:bg-zinc-900 dark:group-hover:bg-zinc-800/40",
                )}
              >
                <EditLinkButton link={link} />
              </div>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
        Se a janela for estreita, arraste horizontalmente para ver todas as
        colunas.
      </p>
    </section>
  );
}

export function LinksList({
  links,
  shortLinkPrefix,
  emptyAction,
}: LinksListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const allRows = useMemo(
    () => mapLinkRows(links, shortLinkPrefix),
    [links, shortLinkPrefix],
  );
  const filteredRows = useMemo(
    () => allRows.filter((row) => linkRowMatchesQuery(row, searchQuery)),
    [allRows, searchQuery],
  );

  if (links.length === 0) {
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
      <LinksSearchBar
        value={searchQuery}
        onChange={setSearchQuery}
        totalCount={allRows.length}
        visibleCount={filteredRows.length}
      />

      {filteredRows.length === 0 ? (
        <section className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 px-6 py-12 text-center dark:border-zinc-700 dark:bg-zinc-900/30">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Nenhum link encontrado
          </p>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Não há resultados para &ldquo;{searchQuery.trim()}&rdquo;. Tente
            outro termo ou limpe a busca.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="mt-4 text-sm font-medium text-zinc-900 underline underline-offset-2 dark:text-zinc-100"
          >
            Limpar busca
          </button>
        </section>
      ) : (
        <>
          <LinksMobileCards rows={filteredRows} />
          <LinksDesktopTable rows={filteredRows} />
        </>
      )}
    </div>
  );
}
