import Link from "next/link";
import { AppPageHeader } from "@/components/layout/app-page-header";
import { LinksList } from "@/components/links/links-list";
import { listLinks } from "@/lib/links/list-links";
import { getShortLinkPrefix } from "@/lib/utils";

export const metadata = {
  title: "Links criados | QR Link Manager",
  description: "Lista de links curtos cadastrados para QR Code.",
};

export default async function LinksPage() {
  const links = await listLinks();
  const totalLabel =
    links.length === 1 ? "1 link no total" : `${links.length} links no total`;

  return (
    <div className="min-h-full bg-white px-4 py-8 text-zinc-900 sm:px-8 sm:py-10 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto w-full max-w-6xl">
        <AppPageHeader active="list" />

        <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
              Links criados
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {totalLabel}
            </p>
          </div>
          <Link
            href="/links/new"
            className="inline-flex h-10 shrink-0 items-center justify-center self-start rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white hover:bg-zinc-800 sm:self-center dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            Criar link
          </Link>
        </div>

        <LinksList links={links} shortLinkPrefix={getShortLinkPrefix()} />
      </div>
    </div>
  );
}
