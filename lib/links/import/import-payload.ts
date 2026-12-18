import { z } from "zod";
import { normalizeDestinationUrl } from "@/lib/validations/link";
import { IMPORT_MAX_ROWS } from "@/lib/links/import/columns";
import { tagMatchKey } from "@/lib/links/import/normalize";
import type { EvaluatedImportRow } from "@/lib/links/import/types";

export type ImportExpiryInput =
  { kind: "keep" } | { kind: "none" } | { kind: "date"; iso: string };

export type ImportRowInput = {
  line: number;
  mode: "create" | "update";
  linkId?: string;
  /** null = manter o título atual (atualização com célula vazia). */
  title: string | null;
  slug: string;
  destination: string;
  /** null = manter as tags atuais (atualização com célula vazia). */
  tags: string[] | null;
  expiry: ImportExpiryInput;
};

export type ImportLinksInput = { createTags: string[]; rows: ImportRowInput[] };

const expirySchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("keep") }),
  z.object({ kind: z.literal("none") }),
  z.object({ kind: z.literal("date"), iso: z.iso.datetime() }),
]);

const rowSchema = z
  .object({
    line: z.number().int().min(1),
    mode: z.enum(["create", "update"]),
    linkId: z.uuid().optional(),
    title: z.string().max(200).nullable(),
    slug: z.string().max(64),
    destination: z.string().max(4096),
    tags: z.array(z.string().max(64)).max(20).nullable(),
    expiry: expirySchema,
  })
  .refine((row) => row.mode === "create" || row.linkId !== undefined, {
    message: "Atualização sem link.",
    path: ["linkId"],
  })
  .refine((row) => row.mode === "update" || row.title !== null, {
    message: "Link novo sem título.",
    path: ["title"],
  });

export const importLinksInputSchema: z.ZodType<ImportLinksInput> = z.object({
  createTags: z.array(z.string().trim().min(1).max(64)).max(200),
  rows: z.array(rowSchema).min(1).max(IMPORT_MAX_ROWS),
});

/** Monta o que vai para o servidor: só linhas "new" e "update". */
export function buildImportPayload(
  rows: EvaluatedImportRow[],
): ImportLinksInput {
  const createTags = new Map<string, string>();
  const payloadRows: ImportRowInput[] = [];

  for (const row of rows) {
    if (row.status !== "new" && row.status !== "update") continue;
    const isUpdate = row.status === "update";

    for (const tag of row.resolvedTags) {
      const key = tagMatchKey(tag.name);
      if (tag.isNew && !createTags.has(key)) createTags.set(key, tag.name);
    }

    const expiry: ImportExpiryInput =
      row.expiry.kind === "date"
        ? { kind: "date", iso: row.expiry.iso }
        : row.expiry.kind === "empty" && isUpdate
          ? { kind: "keep" }
          : { kind: "none" };

    payloadRows.push({
      line: row.line,
      mode: isUpdate ? "update" : "create",
      ...(isUpdate && row.existing ? { linkId: row.existing.id } : {}),
      title: isUpdate && !row.title.trim() ? null : row.title.trim(),
      slug: row.slug,
      destination: normalizeDestinationUrl(row.destination),
      tags:
        isUpdate && row.resolvedTags.length === 0
          ? null
          : row.resolvedTags.map((tag) => tag.name),
      expiry,
    });
  }

  return { createTags: [...createTags.values()], rows: payloadRows };
}
