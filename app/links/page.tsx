import { AppPageHeader } from "@/components/layout/app-page-header";
import { LinksList } from "@/components/links/links-list";
import { listLinks } from "@/lib/links/list-links";
import { getShortLinkPrefix } from "@/lib/utils";

export const metadata = {
  title: "Todos os links | QR Link Manager",
  description: "Lista de links curtos cadastrados para QR Code.",
};

export default async function LinksPage() {
  const links = await listLinks();

  return (
    <div className="min-h-full bg-zinc-100 px-4 py-10 text-zinc-900 sm:px-6 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto w-full max-w-3xl">
        <AppPageHeader active="list" />

        <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                Todos os links
              </h1>
              <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                Links encurtados cadastrados, do mais recente ao mais antigo.
              </p>
            </div>
            {links.length > 0 ? (
              <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                {links.length} {links.length === 1 ? "link" : "links"}
              </p>
            ) : null}
          </div>

          <LinksList links={links} shortLinkPrefix={getShortLinkPrefix()} />
        </section>
      </div>
    </div>
  );
}
