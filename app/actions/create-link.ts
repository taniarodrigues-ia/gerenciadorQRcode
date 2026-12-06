"use server";

import { createClient } from "@/lib/supabase/server";
import { getAppBaseUrl } from "@/lib/utils";
import { createLinkSchema } from "@/lib/validations/link";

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
      },
    };
  }

  const { title, destinationUrl, customSlug } = parsed.data;

  try {
    const supabase = await createClient();

    const insertLink = async (slug: string) =>
      supabase
        .from("links")
        .insert({
          slug,
          title,
          destination_url: destinationUrl,
        })
        .select("slug, destination_url")
        .single();

    const { data: link, error } = await insertLink(customSlug);

    if (error?.code === "23505") {
      return {
        status: "error",
        message: "Este slug já está em uso.",
        fieldErrors: {
          customSlug: ["Escolha outro slug."],
        },
      };
    }

    if (error || !link) {
      return {
        status: "error",
        message: error?.message ?? "Não foi possível salvar o link.",
      };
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
