"use server";

import { createClient } from "@/lib/supabase/server";
import { linkIdSchema } from "@/lib/validations/link";

export type DeleteLinkResult =
  { status: "success" } | { status: "error"; message: string };

export async function deleteLink(
  linkIdRaw: unknown,
): Promise<DeleteLinkResult> {
  const parsed = linkIdSchema.safeParse(linkIdRaw);
  if (!parsed.success) {
    return { status: "error", message: "Link inválido." };
  }

  const linkId = parsed.data;

  try {
    const supabase = await createClient();

    const { data: existing, error: existingError } = await supabase
      .from("links")
      .select("id")
      .eq("id", linkId)
      .maybeSingle();

    if (existingError) {
      return { status: "error", message: existingError.message };
    }

    if (!existing) {
      return { status: "error", message: "Link não encontrado." };
    }

    const { data: deleted, error } = await supabase
      .from("links")
      .delete()
      .eq("id", linkId)
      .select("id");

    if (error) {
      return { status: "error", message: error.message };
    }

    if (!deleted?.length) {
      return {
        status: "error",
        message:
          "Exclusão bloqueada pelo banco (política RLS). No Supabase, aplique a migration 20251206180000_links_delete_public (SQL Editor ou supabase db push) e tente de novo.",
      };
    }

    return { status: "success" };
  } catch {
    return {
      status: "error",
      message: "Não foi possível excluir o link. Tente novamente.",
    };
  }
}
