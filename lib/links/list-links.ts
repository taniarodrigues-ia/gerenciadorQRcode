import { createClient } from "@/lib/supabase/server";

export type LinkListItem = {
  id: string;
  slug: string;
  title: string | null;
  destinationUrl: string;
  createdAt: string;
  expiresAt: string | null;
  tags: { id: string; name: string }[];
};

type LinkTagsJoinRow = {
  tags: { id: string; name: string } | null;
};

type LinkQueryRow = {
  id: string;
  slug: string;
  title: string | null;
  destination_url: string;
  created_at: string;
  expires_at: string | null;
  link_tags: LinkTagsJoinRow[] | null;
};

export async function listLinks(): Promise<LinkListItem[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("links")
    .select(
      `
      id,
      slug,
      title,
      destination_url,
      created_at,
      expires_at,
      link_tags (
        tags ( id, name )
      )
    `,
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as LinkQueryRow[]).map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    destinationUrl: row.destination_url,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    tags: (row.link_tags ?? []).flatMap((join) =>
      join.tags ? [join.tags] : [],
    ),
  }));
}
