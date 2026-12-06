import Link from "next/link";
import { CopyTextButton } from "@/components/links/copy-text-button";
import {
  formatLinkDateTime,
  getLinkExpirationStatus,
} from "@/lib/links/link-status";
import type { LinkListItem } from "@/lib/links/list-links";
import { cn } from "@/lib/utils";

type LinksListProps = {
  links: LinkListItem[];
  shortLinkPrefix: string;
};

function ExpirationBadge({ expiresAt }: { expiresAt: string | null }) {
  const status = getLinkExpirationStatus(expiresAt);
  if (status === "none") return null;

  const label =
    status === "expired"
      ? "Expirado"
      : `Expira em ${formatLinkDateTime(expiresAt!)}`;

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
        status === "expired"
          ? "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-200"
          : "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-100",
      )}
    >
      {label}
    </span>
  );
}

function LinkRow({
  link,
  shortLinkPrefix,
}: {
  link: LinkListItem;
  shortLinkPrefix: string;
}) {
  const shortUrl = `${shortLinkPrefix}${link.slug}`;
  const displayTitle = link.title?.trim() || link.slug;

  return (
    <article className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
              {displayTitle}
            </h2>
            <ExpirationBadge expiresAt={link.expiresAt} />
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Criado em {formatLinkDateTime(link.createdAt)}
          </p>
        </div>
      </div>

      <dl className="mt-4 space-y-3 text-sm">
        <div className="space-y-1">
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Link curto
          </dt>
          <dd className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <a
              href={shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 break-all font-mono text-zinc-900 underline underline-offset-2 dark:text-zinc-100"
            >
              {shortUrl}
            </a>
            <CopyTextButton text={shortUrl} />
          </dd>
        </div>

        <div className="space-y-1">
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Destino
          </dt>
          <dd>
            <a
              href={link.destinationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all text-zinc-700 underline underline-offset-2 dark:text-zinc-300"
            >
              {link.destinationUrl}
            </a>
          </dd>
        </div>
      </dl>

      {link.tags.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tags">
          {link.tags.map((tag) => (
            <li
              key={tag.id}
              className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              {tag.name}
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}

export function LinksList({ links, shortLinkPrefix }: LinksListProps) {
  if (links.length === 0) {
    return (
      <section className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/80 px-6 py-10 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Nenhum link cadastrado ainda
        </p>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Crie o primeiro link curto para usar no QR Code.
        </p>
        <Link
          href="/links/new"
          className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          Criar link
        </Link>
      </section>
    );
  }

  return (
    <ul className="space-y-4">
      {links.map((link) => (
        <li key={link.id}>
          <LinkRow link={link} shortLinkPrefix={shortLinkPrefix} />
        </li>
      ))}
    </ul>
  );
}
