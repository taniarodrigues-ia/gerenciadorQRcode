import { TagsManager } from "@/components/tags/tags-manager";
import { listTagsWithCounts } from "@/lib/tags/list-tags-with-counts";

export const metadata = {
  title: "Tags | QR Links",
  description: "Crie, renomeie e exclua as tags usadas para classificar links.",
};

export default async function TagsPage() {
  const tags = await listTagsWithCounts();

  return <TagsManager tags={tags} />;
}
