"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  customSlugSchema,
  slugUnavailableMessage,
} from "@/lib/validations/link";
import {
  expiryError,
  IMPORT_MAX_TAGS_PER_LINK,
  importDestinationSchema,
  importTitleSchema,
} from "@/lib/links/import/evaluate-rows";
import {
  importLinksInputSchema,
  type ImportRowInput,
} from "@/lib/links/import/import-payload";
import { tagMatchKey } from "@/lib/links/import/normalize";

export type ImportLinksResult =
  | {
      status: "success";
      created: number;
      updated: number;
      failed: { line: number; message: string }[];
    }
  | { status: "error"; message: string };

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

/** Garante as tags pedidas e devolve o mapa tagMatchKey → id de todas as tags. */
async function ensureTags(
  supabase: SupabaseClient,
  createTags: string[],
): Promise<Map<string, string>> {
  const { data, error } = await supabase.from("tags").select("id, name");
  if (error) throw new Error(error.message);
  const idByKey = new Map<string, string>();
  for (const tag of data ?? []) idByKey.set(tagMatchKey(tag.name), tag.id);

  for (const name of createTags) {
    const key = tagMatchKey(name);
    if (idByKey.has(key)) continue;
    const { data: created, error: createError } = await supabase
      .from("tags")
      .insert({ name: name.trim() })
      .select("id")
      .single();
    if (createError || !created) {
      throw new Error(`Não foi possível cadastrar a tag “${name}”.`);
    }
    idByKey.set(key, created.id);
  }
  return idByKey;
}

function validateRow(
  row: ImportRowInput,
  currentExpiresAt: string | null | undefined,
  now: Date,
): string | null {
  const checks = [
    ...(row.title === null ? [] : [importTitleSchema.safeParse(row.title)]),
    importDestinationSchema.safeParse(row.destination),
    customSlugSchema.safeParse(row.slug),
  ];
  for (const check of checks) {
    if (!check.success)
      return check.error.issues[0]?.message ?? "Linha inválida.";
  }
  if (row.tags && row.tags.length > IMPORT_MAX_TAGS_PER_LINK) {
    return `Use no máximo ${IMPORT_MAX_TAGS_PER_LINK} tags por link.`;
  }
  if (row.expiry.kind === "date") {
    return expiryError(row.expiry, currentExpiresAt, now);
  }
  return null;
}

async function replaceLinkTags(
  supabase: SupabaseClient,
  linkId: string,
  tagIds: string[],
  replace: boolean,
): Promise<string | null> {
  if (replace) {
    const { error } = await supabase
      .from("link_tags")
      .delete()
      .eq("link_id", linkId);
    if (error) return "Não foi possível atualizar as tags.";
  }
  if (tagIds.length === 0) return null;
  const { error } = await supabase
    .from("link_tags")
    .insert(tagIds.map((tagId) => ({ link_id: linkId, tag_id: tagId })));
  return error ? "Não foi possível salvar as tags." : null;
}

/** Grava um lote da importação. Cada linha tem seu próprio resultado. */
export async function importLinks(
  inputRaw: unknown,
): Promise<ImportLinksResult> {
  const parsed = importLinksInputSchema.safeParse(inputRaw);
  if (!parsed.success) {
    return { status: "error", message: "Dados da importação inválidos." };
  }
  const { createTags, rows } = parsed.data;
  const now = new Date();

  try {
    const supabase = await createClient();
    const tagIdByKey = await ensureTags(supabase, createTags);

    const updateIds = rows.flatMap((row) => (row.linkId ? [row.linkId] : []));
    const currentById = new Map<string, string | null>();
    if (updateIds.length > 0) {
      const { data, error } = await supabase
        .from("links")
        .select("id, expires_at")
        .in("id", updateIds);
      if (error) throw new Error(error.message);
      for (const link of data ?? []) currentById.set(link.id, link.expires_at);
    }

    let created = 0;
    let updated = 0;
    const failed: { line: number; message: string }[] = [];

    for (const row of rows) {
      const isUpdate = row.mode === "update" && row.linkId !== undefined;
      if (isUpdate && !currentById.has(row.linkId!)) {
        failed.push({ line: row.line, message: "Link não encontrado." });
        continue;
      }
      const message = validateRow(
        row,
        isUpdate ? currentById.get(row.linkId!) : undefined,
        now,
      );
      if (message) {
        failed.push({ line: row.line, message });
        continue;
      }

      const tagIds = [
        ...new Set(
          (row.tags ?? []).flatMap((name) => {
            const id = tagIdByKey.get(tagMatchKey(name));
            return id ? [id] : [];
          }),
        ),
      ];
      const expiresAt =
        row.expiry.kind === "date"
          ? row.expiry.iso
          : row.expiry.kind === "none"
            ? null
            : undefined;

      if (isUpdate) {
        const { error } = await supabase
          .from("links")
          .update({
            ...(row.title !== null ? { title: row.title } : {}),
            destination_url: row.destination,
            ...(expiresAt !== undefined ? { expires_at: expiresAt } : {}),
          })
          .eq("id", row.linkId!)
          .select("id")
          .single();
        if (error) {
          failed.push({
            line: row.line,
            message: "Não foi possível atualizar o link.",
          });
          continue;
        }
        const tagsError =
          row.tags === null
            ? null
            : await replaceLinkTags(supabase, row.linkId!, tagIds, true);
        if (tagsError) {
          failed.push({ line: row.line, message: tagsError });
          continue;
        }
        updated += 1;
        continue;
      }

      const { data: link, error } = await supabase
        .from("links")
        .insert({
          slug: row.slug,
          title: row.title ?? "",
          destination_url: row.destination,
          expires_at: expiresAt ?? null,
        })
        .select("id")
        .single();
      if (error || !link) {
        failed.push({
          line: row.line,
          message:
            error?.code === "23505"
              ? slugUnavailableMessage
              : "Não foi possível criar o link.",
        });
        continue;
      }
      const tagsError = await replaceLinkTags(supabase, link.id, tagIds, false);
      if (tagsError) {
        failed.push({ line: row.line, message: tagsError });
        continue;
      }
      created += 1;
    }

    if (created > 0 || updated > 0 || createTags.length > 0) {
      revalidatePath("/links");
      revalidatePath("/dashboard");
    }
    return { status: "success", created, updated, failed };
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error && error.message.startsWith("Não foi")
          ? error.message
          : "Não foi possível concluir a importação. Tente de novo.",
    };
  }
}
