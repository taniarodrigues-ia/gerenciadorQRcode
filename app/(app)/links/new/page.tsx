import { NewLinkPageView } from "@/components/links/new-link-page-view";
import { listTags } from "@/lib/tags/list-tags";
import { getShortLinkPrefix } from "@/lib/utils";

export const metadata = {
  title: "Novo link | QR Links",
  description: "Cadastre um novo link curto para QR Code.",
};

export default async function NewLinkPage() {
  const tags = await listTags();

  return <NewLinkPageView tags={tags} shortLinkPrefix={getShortLinkPrefix()} />;
}
