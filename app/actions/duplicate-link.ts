"use server";

import { generateLinkSlug } from "@/lib/slug";
import { createClient } from "@/lib/supabase/server";
import { getAppBaseUrl } from "@/lib/utils";
import { customSlugSchema, linkIdSchema } from "@/lib/validations/link";

export type DuplicateLinkResult =
  | { status: "success"; slug: string; shortUrl: string }
  | { status: "error"; message: string };

function buildDuplicateTitle(title: string | null, slug: string): string {
  const base = title?.trim() || slug;
  const suffix = " (cópia)";
  const maxLength = 120;
  if (base.length + suffix.length <= maxLength) {
    return `${base}${suffix}`;
  }
  return `${base.slice(0, maxLength - suffix.length).trimEnd()}${suffix}`;
}

function buildDuplicateSlugCandidates(baseSlug: string): string[] {
  const normalized = baseSlug.toLowerCase();
  const candidates: string[] = [];

  for (const suffix of ["-copia", "-2", "-3"]) {
    const trimmedBase = normalized.slice(0, Math.max(3, 32 - suffix.length));
    const candidate = `${trimmedBase}${suffix}`;
    if (customSlugSchema.safeParse(candidate).success) {
      candidates.push(candidate);
    }
  }

  candidates.push(generateLinkSlug());
  return [...new Set(candidates)];
}

export async function duplicateLink(
  linkIdRaw: unknown,
): Promise<DuplicateLinkResult> {
  const parsed = linkIdSchema.safeParse(linkIdRaw);
  if (!parsed.success) {
    return { status: "error", message: "Link inválido." };
  }

  const linkId = parsed.data;

  try {
    const supabase = await createClient();

    const { data: source, error: sourceError } = await supabase
      .from("links")
      .select(
        `
        id,
        slug,
        title,
        destination_url,
        expires_at,
        is_active,
        inactive_destination_url,
        expired_destination_url,
        link_tags ( tag_id )
      `,
      )
      .eq("id", linkId)
      .maybeSingle();

    if (sourceError) {
      return { status: "error", message: sourceError.message };
    }

    if (!source) {
      return { status: "error", message: "Link não encontrado." };
    }

    const title = buildDuplicateTitle(source.title, source.slug);
    type LinkTagRow = { tag_id: string };
    const tagIds = ((source.link_tags ?? []) as LinkTagRow[])
      .map((row) => row.tag_id)
      .filter(Boolean);

    const slugCandidates = buildDuplicateSlugCandidates(source.slug);
    let created: { id: string; slug: string; destination_url: string } | null =
      null;
    let lastError: string | null = null;

    for (const slug of slugCandidates) {
      const { data: link, error } = await supabase
        .from("links")
        .insert({
          slug,
          title,
          destination_url: source.destination_url,
          expires_at: source.expires_at,
          is_active: source.is_active ?? true,
          inactive_destination_url: source.inactive_destination_url,
          expired_destination_url: source.expired_destination_url,
        })
        .select("id, slug, destination_url")
        .maybeSingle();

      if (!error && link) {
        created = link;
        break;
      }

      if (error?.code === "23505") {
        continue;
      }

      lastError = error?.message ?? "Não foi possível duplicar o link.";
      break;
    }

    if (!created) {
      return {
        status: "error",
        message: lastError ?? "Não foi possível gerar um slug disponível.",
      };
    }

    if (tagIds.length > 0) {
      const { error: tagError } = await supabase.from("link_tags").insert(
        tagIds.map((tagId) => ({
          link_id: created.id,
          tag_id: tagId,
        })),
      );

      if (tagError) {
        return { status: "error", message: tagError.message };
      }
    }

    const shortUrl = `${getAppBaseUrl()}/r/${created.slug}`;

    return { status: "success", slug: created.slug, shortUrl };
  } catch {
    return {
      status: "error",
      message: "Não foi possível duplicar o link. Tente novamente.",
    };
  }
}
