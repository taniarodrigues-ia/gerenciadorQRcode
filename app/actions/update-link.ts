"use server";

import {
  createLinkSchema,
  expiresAtToIso,
  linkIdSchema,
  normalizeDestinationUrl,
  slugUnavailableMessage,
} from "@/lib/validations/link";
import { createClient } from "@/lib/supabase/server";
import { getAppBaseUrl } from "@/lib/utils";
import type { CreateLinkState } from "@/app/actions/create-link";

export type UpdateLinkState = CreateLinkState;

export async function updateLink(
  _prevState: UpdateLinkState,
  formData: FormData,
): Promise<UpdateLinkState> {
  const linkIdResult = linkIdSchema.safeParse(formData.get("linkId"));
  if (!linkIdResult.success) {
    return {
      status: "error",
      message: "Link inválido.",
    };
  }

  const linkId = linkIdResult.data;

  const parsed = createLinkSchema.safeParse({
    title: formData.get("title"),
    destinationUrl: formData.get("destinationUrl"),
    customSlug: formData.get("customSlug"),
    tagIds: formData.getAll("tagIds"),
    linkExpires: formData.get("linkExpires"),
    expiresAt: formData.get("expiresAt"),
    linkActive: formData.get("linkActive"),
    inactiveDestinationUrl: formData.get("inactiveDestinationUrl"),
    expiredDestinationUrl: formData.get("expiredDestinationUrl"),
  });

  if (!parsed.success) {
    const flat = parsed.error.flatten().fieldErrors;
    return {
      status: "error",
      message: "Revise os campos abaixo.",
      fieldErrors: {
        title: flat.title,
        destinationUrl: flat.destinationUrl,
        customSlug: flat.customSlug,
        tagIds: flat.tagIds,
        expiresAt: flat.expiresAt,
        inactiveDestinationUrl: flat.inactiveDestinationUrl,
        expiredDestinationUrl: flat.expiredDestinationUrl,
      },
    };
  }

  const {
    title,
    destinationUrl,
    customSlug,
    tagIds,
    linkExpires,
    expiresAt,
    linkActive,
    inactiveDestinationUrl,
    expiredDestinationUrl,
  } = parsed.data;
  const expiresAtIso = linkExpires ? expiresAtToIso(expiresAt) : null;
  const inactiveDestinationUrlDb =
    !linkActive || !inactiveDestinationUrl.trim()
      ? null
      : normalizeDestinationUrl(inactiveDestinationUrl);
  const expiredDestinationUrlDb =
    !linkExpires || !expiredDestinationUrl.trim()
      ? null
      : normalizeDestinationUrl(expiredDestinationUrl);

  try {
    const supabase = await createClient();

    const { data: existing, error: existingError } = await supabase
      .from("links")
      .select("id, slug")
      .eq("id", linkId)
      .maybeSingle();

    if (existingError) {
      return { status: "error", message: existingError.message };
    }

    if (!existing) {
      return { status: "error", message: "Link não encontrado." };
    }

    const { data: link, error } = await supabase
      .from("links")
      .update({
        slug: customSlug,
        title,
        destination_url: destinationUrl,
        expires_at: expiresAtIso,
        is_active: linkActive,
        inactive_destination_url: inactiveDestinationUrlDb,
        expired_destination_url: expiredDestinationUrlDb,
      })
      .eq("id", linkId)
      .select("id, slug, destination_url")
      .maybeSingle();

    if (error?.code === "23505") {
      return {
        status: "error",
        message: slugUnavailableMessage,
        fieldErrors: { customSlug: [slugUnavailableMessage] },
      };
    }

    if (error?.code === "PGRST116") {
      return {
        status: "error",
        message:
          "Não foi possível salvar as alterações no banco. Nenhuma linha foi atualizada.",
      };
    }

    if (error || !link) {
      return {
        status: "error",
        message:
          error?.message ??
          "Não foi possível atualizar o link. Nenhuma alteração foi aplicada.",
      };
    }

    const { error: deleteTagsError } = await supabase
      .from("link_tags")
      .delete()
      .eq("link_id", linkId);

    if (deleteTagsError) {
      return { status: "error", message: deleteTagsError.message };
    }

    if (tagIds.length > 0) {
      const uniqueTagIds = [...new Set(tagIds)];
      const { data: existingTags, error: tagsLookupError } = await supabase
        .from("tags")
        .select("id")
        .in("id", uniqueTagIds);

      if (tagsLookupError) {
        return { status: "error", message: tagsLookupError.message };
      }

      if ((existingTags?.length ?? 0) !== uniqueTagIds.length) {
        return {
          status: "error",
          message: "Uma ou mais tags selecionadas não existem.",
          fieldErrors: { tagIds: ["Selecione apenas tags da lista."] },
        };
      }

      const { error: linkTagsError } = await supabase.from("link_tags").insert(
        uniqueTagIds.map((tagId) => ({
          link_id: linkId,
          tag_id: tagId,
        })),
      );

      if (linkTagsError) {
        return { status: "error", message: linkTagsError.message };
      }
    }

    return {
      status: "success",
      data: {
        shortUrl: `${getAppBaseUrl()}/r/${link.slug}`,
        destinationUrl: link.destination_url,
      },
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erro inesperado ao atualizar o link.";
    return { status: "error", message };
  }
}
