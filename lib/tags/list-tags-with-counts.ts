import { createClient } from "@/lib/supabase/server";

export type TagWithCount = {
  id: string;
  name: string;
  createdAt: string;
  linkCount: number;
};

export async function listTagsWithCounts(): Promise<TagWithCount[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tags")
    .select("id, name, created_at, link_tags(count)")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((tag) => {
    const relation = tag.link_tags as unknown as { count: number }[] | null;
    return {
      id: tag.id,
      name: tag.name,
      createdAt: tag.created_at,
      linkCount: relation?.[0]?.count ?? 0,
    };
  });
}
