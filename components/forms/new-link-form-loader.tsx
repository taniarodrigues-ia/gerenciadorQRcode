import { CreateLinkForm } from "@/components/forms/create-link-form";
import { listTags } from "@/lib/tags/list-tags";
import { getShortLinkPrefix } from "@/lib/utils";

export async function NewLinkFormLoader() {
  const tags = await listTags();

  return <CreateLinkForm tags={tags} shortLinkPrefix={getShortLinkPrefix()} />;
}
