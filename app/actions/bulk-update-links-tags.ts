"use server";

import { createClient } from "@/lib/supabase/server";
import { bulkLinkTagsSchema } from "@/lib/validations/link";

export type BulkUpdateLinksTagsResult =
  | { status: "success"; updatedCount: number }
  | { status: "error"; message: string };

export async function bulkUpdateLinksTags(
  inputRaw: unknown,
): Promise<BulkUpdateLinksTagsResult> {
  const parsed = bulkLinkTagsSchema.safeParse(inputRaw);
  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.flatten().formErrors[0] ??
        "Dados inválidos para alterar tags.",
    };
  }

  const linkIds = [...new Set(parsed.data.linkIds)];
  const tagIds = [...new Set(parsed.data.tagIds)];

  try {
    const supabase = await createClient();

    const { data: existingLinks, error: linksError } = await supabase
      .from("links")
      .select("id")
      .in("id", linkIds);

    if (linksError) {
      return { status: "error", message: linksError.message };
    }

    if ((existingLinks?.length ?? 0) !== linkIds.length) {
      return {
        status: "error",
        message: "Um ou mais links selecionados não existem mais.",
      };
    }

    if (tagIds.length > 0) {
      const { data: existingTags, error: tagsLookupError } = await supabase
        .from("tags")
        .select("id")
        .in("id", tagIds);

      if (tagsLookupError) {
        return { status: "error", message: tagsLookupError.message };
      }

      if ((existingTags?.length ?? 0) !== tagIds.length) {
        return {
          status: "error",
          message: "Uma ou mais tags selecionadas não existem.",
        };
      }
    }

    const { error: deleteTagsError } = await supabase
      .from("link_tags")
      .delete()
      .in("link_id", linkIds);

    if (deleteTagsError) {
      return { status: "error", message: deleteTagsError.message };
    }

    if (tagIds.length > 0) {
      const rows = linkIds.flatMap((linkId) =>
        tagIds.map((tagId) => ({ link_id: linkId, tag_id: tagId })),
      );

      const { error: insertError } = await supabase
        .from("link_tags")
        .insert(rows);

      if (insertError) {
        return { status: "error", message: insertError.message };
      }
    }

    return { status: "success", updatedCount: linkIds.length };
  } catch {
    return {
      status: "error",
      message: "Não foi possível alterar as tags. Tente novamente.",
    };
  }
}
