"use server";

import { createClient } from "@/lib/supabase/server";
import { getAppBaseUrl } from "@/lib/utils";
import {
  createLinkSchema,
  expiresAtToIso,
  normalizeDestinationUrl,
  slugUnavailableMessage,
} from "@/lib/validations/link";

export type CreateLinkState =
  | { status: "idle" }
  | {
      status: "success";
      data: {
        shortUrl: string;
        destinationUrl: string;
      };
    }
  | {
      status: "error";
      message: string;
      fieldErrors?: {
        title?: string[];
        destinationUrl?: string[];
        customSlug?: string[];
        tagIds?: string[];
        expiresAt?: string[];
        inactiveDestinationUrl?: string[];
        expiredDestinationUrl?: string[];
      };
    };

export async function createLink(
  _prevState: CreateLinkState,
  formData: FormData,
): Promise<CreateLinkState> {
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

    const insertLink = async (slug: string) =>
      supabase
        .from("links")
        .insert({
          slug,
          title,
          destination_url: destinationUrl,
          expires_at: expiresAtIso,
          is_active: linkActive,
          inactive_destination_url: inactiveDestinationUrlDb,
          expired_destination_url: expiredDestinationUrlDb,
        })
        .select("id, slug, destination_url")
        .single();

    const { data: link, error } = await insertLink(customSlug);

    if (error?.code === "23505") {
      return {
        status: "error",
        message: slugUnavailableMessage,
        fieldErrors: {
          customSlug: [slugUnavailableMessage],
        },
      };
    }

    if (error || !link) {
      return {
        status: "error",
        message: error?.message ?? "Não foi possível salvar o link.",
      };
    }

    if (tagIds.length > 0) {
      const uniqueTagIds = [...new Set(tagIds)];
      const { data: existingTags, error: tagsLookupError } = await supabase
        .from("tags")
        .select("id")
        .in("id", uniqueTagIds);

      if (tagsLookupError) {
        return {
          status: "error",
          message: tagsLookupError.message,
        };
      }

      if ((existingTags?.length ?? 0) !== uniqueTagIds.length) {
        return {
          status: "error",
          message: "Uma ou mais tags selecionadas não existem.",
          fieldErrors: {
            tagIds: ["Selecione apenas tags da lista."],
          },
        };
      }

      const { error: linkTagsError } = await supabase.from("link_tags").insert(
        uniqueTagIds.map((tagId) => ({
          link_id: link.id,
          tag_id: tagId,
        })),
      );

      if (linkTagsError) {
        return {
          status: "error",
          message: linkTagsError.message,
        };
      }
    }

    const shortUrl = `${getAppBaseUrl()}/r/${link.slug}`;

    return {
      status: "success",
      data: {
        shortUrl,
        destinationUrl: link.destination_url,
      },
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erro inesperado ao criar o link.";
    return { status: "error", message };
  }
}
