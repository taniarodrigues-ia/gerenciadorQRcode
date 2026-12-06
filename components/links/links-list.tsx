"use client";

import type { ReactNode } from "react";
import { EditLinkButton } from "@/components/links/create-link-dialog";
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

const thClass =
  "px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 lg:px-4 dark:text-zinc-500";
const tdClass =
  "border-t border-zinc-100 px-3 py-3.5 align-top text-sm text-zinc-700 lg:px-4 dark:border-zinc-800 dark:text-zinc-300";

const wrapLinkClass =
  "break-all font-mono text-[12px] leading-relaxed text-zinc-600 underline-offset-2 hover:underline lg:text-[13px] dark:text-zinc-400";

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

function WrappingExternalLink({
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
      className={cn(wrapLinkClass, className)}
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
                <WrappingExternalLink href={shortUrl}>
                  {shortUrl}
                </WrappingExternalLink>
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500">
                Destino
              </dt>
              <dd className="mt-1">
                <WrappingExternalLink href={link.destinationUrl}>
                  {link.destinationUrl}
                </WrappingExternalLink>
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
    <div className="hidden min-w-0 lg:block">
      <div className="w-full min-w-0 overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <table className="w-full table-fixed border-collapse">
          <colgroup>
            <col className="w-[12%]" />
            <col className="w-[22%]" />
            <col className="w-[20%]" />
            <col className="w-[9%]" />
            <col className="w-[11%]" />
            <col className="w-[13%]" />
            <col className="w-[13%]" />
          </colgroup>
          <thead>
            <tr className="bg-white dark:bg-zinc-900">
              <th scope="col" className={thClass}>
                Título
              </th>
              <th scope="col" className={thClass}>
                Link curto
              </th>
              <th scope="col" className={thClass}>
                Destino
              </th>
              <th scope="col" className={thClass}>
                Tags
              </th>
              <th scope="col" className={thClass}>
                Expiração
              </th>
              <th scope="col" className={thClass}>
                Criado em
              </th>
              <th scope="col" className={cn(thClass, "pr-4 text-right")}>
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ link, shortUrl, displayTitle }) => (
              <tr
                key={link.id}
                className="bg-white transition-colors hover:bg-zinc-50/80 dark:bg-zinc-900 dark:hover:bg-zinc-800/40"
              >
                <td
                  className={cn(
                    tdClass,
                    "break-words font-semibold text-zinc-900 dark:text-zinc-100",
                  )}
                >
                  {displayTitle}
                </td>
                <td className={tdClass}>
                  <WrappingExternalLink href={shortUrl}>
                    {shortUrl}
                  </WrappingExternalLink>
                </td>
                <td className={tdClass}>
                  <WrappingExternalLink href={link.destinationUrl}>
                    {link.destinationUrl}
                  </WrappingExternalLink>
                </td>
                <td className={tdClass}>
                  <TagsCell tags={link.tags} />
                </td>
                <td className={tdClass}>
                  <ExpirationPill expiresAt={link.expiresAt} />
                </td>
                <td
                  className={cn(
                    tdClass,
                    "break-words text-zinc-600 dark:text-zinc-400",
                  )}
                >
                  {formatLinkDateTime(link.createdAt)}
                </td>
                <td className={cn(tdClass, "pr-4 text-right")}>
                  <EditLinkButton link={link} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function LinksList({
  links,
  shortLinkPrefix,
  emptyAction,
}: LinksListProps) {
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

  const rows = mapLinkRows(links, shortLinkPrefix);

  return (
    <div className="min-w-0">
      <LinksMobileCards rows={rows} />
      <LinksDesktopTable rows={rows} />
    </div>
  );
}
