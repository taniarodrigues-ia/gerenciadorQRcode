import { LinksPageShell } from "@/components/links/links-page-shell";
import { listLinks } from "@/lib/links/list-links";
import { listTags } from "@/lib/tags/list-tags";
import { getShortLinkPrefix } from "@/lib/utils";

export const metadata = {
  title: "Links criados | QR Link Manager",
  description: "Lista de links curtos cadastrados para QR Code.",
};

export default async function LinksPage({
  searchParams,
}: {
  searchParams: Promise<{ criar?: string }>;
}) {
  const params = await searchParams;
  const [links, tags] = await Promise.all([listLinks(), listTags()]);
  const totalLabel =
    links.length === 1 ? "1 link no total" : `${links.length} links no total`;

  return (
    <LinksPageShell
      links={links}
      tags={tags}
      shortLinkPrefix={getShortLinkPrefix()}
      totalLabel={totalLabel}
      defaultOpenCreate={params.criar === "1"}
    />
  );
}
