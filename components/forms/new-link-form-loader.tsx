import { CreateLinkForm } from "@/components/forms/create-link-form";
import { createClient } from "@/lib/supabase/server";
import { getShortLinkPrefix } from "@/lib/utils";

export async function NewLinkFormLoader() {
  const supabase = await createClient();
  const { data: tags } = await supabase
    .from("tags")
    .select("id, name")
    .order("name", { ascending: true });

  return (
    <CreateLinkForm tags={tags ?? []} shortLinkPrefix={getShortLinkPrefix()} />
  );
}
