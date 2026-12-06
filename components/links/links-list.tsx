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
  "whitespace-nowrap px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500";
const tdClass =
  "border-t border-zinc-100 px-4 py-3.5 align-middle text-sm text-zinc-700 dark:border-zinc-800 dark:text-zinc-300";

function ExpirationPill({ expiresAt }: { expiresAt: string | null }) {
  const { label, tone } = getExpirationDisplay(expiresAt);

  return (
    <span
      className={cn(
        "inline-flex max-w-[10rem] truncate rounded-full px-2.5 py-1 text-xs font-medium",
        tone === "neutral" &&
          "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
        tone === "warning" &&
          "bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-100",
        tone === "danger" &&
          "bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-200",
      )}
      title={label}
    >
      {label}
    </span>
  );
}

function TagsCell({ tags }: { tags: LinkListItem["tags"] }) {
  if (tags.length === 0) {
    return <span className="text-zinc-400 dark:text-zinc-500">—</span>;
  }

  return (
    <span
      className="block max-w-[8rem] truncate text-zinc-700 dark:text-zinc-300"
      title={tags.map((tag) => tag.name).join(", ")}
    >
      {tags.map((tag) => tag.name).join(", ")}
    </span>
  );
}

function TruncatedLink({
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
      className={cn(
        "block max-w-[11rem] truncate text-zinc-600 underline-offset-2 hover:underline sm:max-w-[14rem] lg:max-w-[18rem] dark:text-zinc-400",
        className,
      )}
      title={children}
    >
      {children}
    </a>
  );
}

function ShortLinkCell({ href, shortUrl }: { href: string; shortUrl: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-block whitespace-nowrap font-mono text-[13px] text-zinc-600 underline-offset-2 hover:underline dark:text-zinc-400"
    >
      {shortUrl}
    </a>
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

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <table className="w-full min-w-[960px] border-collapse">
        <thead>
          <tr className="bg-white dark:bg-zinc-900">
            <th scope="col" className={thClass}>
              Título
            </th>
            <th
              scope="col"
              className={cn(thClass, "min-w-[22rem] whitespace-nowrap")}
            >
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
            <th scope="col" className={cn(thClass, "pr-5 text-right")}>
              Ações
            </th>
          </tr>
        </thead>
        <tbody>
          {links.map((link) => {
            const shortUrl = `${shortLinkPrefix}${link.slug}`;
            const displayTitle = link.title?.trim() || link.slug;

            return (
              <tr
                key={link.id}
                className="bg-white transition-colors hover:bg-zinc-50/80 dark:bg-zinc-900 dark:hover:bg-zinc-800/40"
              >
                <td
                  className={cn(
                    tdClass,
                    "font-semibold text-zinc-900 dark:text-zinc-100",
                  )}
                >
                  <span
                    className="block max-w-[10rem] truncate sm:max-w-[12rem]"
                    title={displayTitle}
                  >
                    {displayTitle}
                  </span>
                </td>
                <td className={cn(tdClass, "min-w-[22rem]")}>
                  <ShortLinkCell href={shortUrl} shortUrl={shortUrl} />
                </td>
                <td className={tdClass}>
                  <TruncatedLink href={link.destinationUrl}>
                    {link.destinationUrl}
                  </TruncatedLink>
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
                    "whitespace-nowrap text-zinc-600 dark:text-zinc-400",
                  )}
                >
                  {formatLinkDateTime(link.createdAt)}
                </td>
                <td className={cn(tdClass, "pr-5 text-right")}>
                  <EditLinkButton link={link} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
