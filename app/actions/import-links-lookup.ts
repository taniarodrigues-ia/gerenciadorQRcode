"use server";

import { createClient } from "@/lib/supabase/server";
import { IMPORT_MAX_ROWS } from "@/lib/links/import/columns";
import type { ImportLookup } from "@/lib/links/import/types";

const LOOKUP_BATCH = 200;

/** Quais slugs já existem (com os dados atuais) e quais tags estão cadastradas. */
export async function lookupImportData(
  slugsRaw: unknown,
): Promise<
  { ok: true; lookup: ImportLookup } | { ok: false; message: string }
> {
  if (!Array.isArray(slugsRaw)) {
    return { ok: false, message: "Lista de slugs inválida." };
  }
  const slugs = [
    ...new Set(
      slugsRaw.filter(
        (slug): slug is string =>
          typeof slug === "string" && slug.length > 0 && slug.length <= 64,
      ),
    ),
  ].slice(0, IMPORT_MAX_ROWS);

  try {
    const supabase = await createClient();
    const existingBySlug: ImportLookup["existingBySlug"] = {};

    for (let start = 0; start < slugs.length; start += LOOKUP_BATCH) {
      const { data, error } = await supabase
        .from("links")
        .select("id, slug, title, destination_url, expires_at")
        .in("slug", slugs.slice(start, start + LOOKUP_BATCH));
      if (error) throw new Error(error.message);
      for (const link of data ?? []) {
        existingBySlug[link.slug] = {
          id: link.id,
          title: link.title ?? "",
          destinationUrl: link.destination_url,
          expiresAt: link.expires_at,
        };
      }
    }

    const { data: tags, error: tagsError } = await supabase
      .from("tags")
      .select("id, name");
    if (tagsError) throw new Error(tagsError.message);

    return { ok: true, lookup: { existingBySlug, tags: tags ?? [] } };
  } catch {
    return {
      ok: false,
      message: "Não foi possível verificar os links existentes. Tente de novo.",
    };
  }
}
