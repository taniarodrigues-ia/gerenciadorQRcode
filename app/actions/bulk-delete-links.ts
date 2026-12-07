"use server";

import { createClient } from "@/lib/supabase/server";
import { linkIdsBulkSchema } from "@/lib/validations/link";

export type BulkDeleteLinksResult =
  | { status: "success"; deletedCount: number }
  | { status: "error"; message: string };

export async function bulkDeleteLinks(
  linkIdsRaw: unknown,
): Promise<BulkDeleteLinksResult> {
  const parsed = linkIdsBulkSchema.safeParse(linkIdsRaw);
  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.flatten().formErrors[0] ?? "Seleção de links inválida.",
    };
  }

  const linkIds = [...new Set(parsed.data)];

  try {
    const supabase = await createClient();

    const { data: deleted, error } = await supabase
      .from("links")
      .delete()
      .in("id", linkIds)
      .select("id");

    if (error) {
      return { status: "error", message: error.message };
    }

    const deletedCount = deleted?.length ?? 0;
    if (deletedCount === 0) {
      return {
        status: "error",
        message:
          "Nenhum link foi excluído. Verifique a seleção ou a política RLS no Supabase.",
      };
    }

    if (deletedCount < linkIds.length) {
      return {
        status: "success",
        deletedCount,
      };
    }

    return { status: "success", deletedCount };
  } catch {
    return {
      status: "error",
      message: "Não foi possível excluir os links. Tente novamente.",
    };
  }
}
