import { z } from "zod";
import {
  customSlugSchema,
  normalizeDestinationUrl,
} from "@/lib/validations/link";
import { parseImportExpiry, tagMatchKey } from "@/lib/links/import/normalize";
import type {
  EvaluatedImportRow,
  ImportLookup,
  ImportRow,
  ParsedExpiry,
} from "@/lib/links/import/types";

export const IMPORT_MAX_TAGS_PER_LINK = 20;

export const importTitleSchema = z
  .string()
  .trim()
  .min(1, "Informe o título.")
  .max(120, "O título pode ter no máximo 120 caracteres.");

export const importDestinationSchema = z
  .string()
  .trim()
  .min(1, "Informe a URL de destino.")
  .max(2048, "A URL é muito longa.")
  .transform(normalizeDestinationUrl)
  .pipe(z.string().url("Informe uma URL válida."));

const PAST_EXPIRY_MESSAGE = "A expiração precisa ser depois do momento atual.";

function firstError(result: { success: boolean; error?: z.ZodError }) {
  return result.success ? null : (result.error?.issues[0]?.message ?? null);
}

function sameMinute(a: string, b: string | null): boolean {
  if (!b) return false;
  return (
    Math.floor(new Date(a).getTime() / 60000) ===
    Math.floor(new Date(b).getTime() / 60000)
  );
}

/** Erro da expiração, ou null. Data passada só vale se igual à atual de um link atualizado. */
export function expiryError(
  expiry: ParsedExpiry,
  currentExpiresAt: string | null | undefined,
  now: Date,
): string | null {
  if (expiry.kind === "invalid") return "Data inválida. Use dd/mm/aaaa hh:mm.";
  if (expiry.kind !== "date") return null;
  if (new Date(expiry.iso).getTime() > now.getTime()) return null;
  if (
    currentExpiresAt !== undefined &&
    sameMinute(expiry.iso, currentExpiresAt)
  ) {
    return null;
  }
  return PAST_EXPIRY_MESSAGE;
}

function existingTagsByKey(lookup: ImportLookup | null) {
  const map = new Map<string, string>();
  for (const tag of lookup?.tags ?? [])
    map.set(tagMatchKey(tag.name), tag.name);
  return map;
}

export function evaluateImportRows(
  rows: ImportRow[],
  lookup: ImportLookup | null,
  tagDecisions: Record<string, boolean>,
  now: Date,
): EvaluatedImportRow[] {
  const tagsByKey = existingTagsByKey(lookup);
  const firstLineBySlug = new Map<string, number>();
  for (const r of [...rows].sort((a, b) => a.line - b.line)) {
    if (!r.ignored && !firstLineBySlug.has(r.slug)) {
      firstLineBySlug.set(r.slug, r.line);
    }
  }

  return rows.map((r) => {
    const existing = lookup?.existingBySlug[r.slug] ?? null;
    const expiry = parseImportExpiry(r.expira);
    const resolvedTags = r.tags.flatMap((name) => {
      const key = tagMatchKey(name);
      const known = tagsByKey.get(key);
      if (known) return [{ name: known, isNew: false }];
      if (tagDecisions[key] === false) return [];
      return [{ name, isNew: true }];
    });

    const keepTitle = existing !== null && !r.title.trim();
    const errors = [
      keepTitle ? null : firstError(importTitleSchema.safeParse(r.title)),
      firstError(importDestinationSchema.safeParse(r.destination)),
      firstError(customSlugSchema.safeParse(r.slug)),
    ].filter((e): e is string => e !== null);

    const firstLine = firstLineBySlug.get(r.slug);
    if (!r.ignored && firstLine !== undefined && firstLine !== r.line) {
      errors.push(`Slug repetido no arquivo (linha ${firstLine}).`);
    }

    const isUpdate = existing !== null && r.updateConfirmed;
    // Link existente: a data já gravada vale também antes de escolher
    // "Atualizar" (reimportar uma exportação não deve acusar erro).
    const expiryMessage = expiryError(
      expiry,
      existing ? existing.expiresAt : undefined,
      now,
    );
    if (expiryMessage) errors.push(expiryMessage);
    if (resolvedTags.length > IMPORT_MAX_TAGS_PER_LINK) {
      errors.push(`Use no máximo ${IMPORT_MAX_TAGS_PER_LINK} tags por link.`);
    }

    const status = r.ignored
      ? "ignored"
      : errors.length > 0
        ? "error"
        : existing
          ? isUpdate
            ? "update"
            : "conflict"
          : "new";

    return { ...r, status, errors, existing, resolvedTags, expiry };
  });
}

export function collectNewTags(
  rows: ImportRow[],
  lookup: ImportLookup | null,
): { key: string; name: string; rowCount: number }[] {
  const tagsByKey = existingTagsByKey(lookup);
  const found = new Map<
    string,
    { key: string; name: string; rowCount: number }
  >();
  for (const r of rows) {
    if (r.ignored) continue;
    for (const name of r.tags) {
      const key = tagMatchKey(name);
      if (tagsByKey.has(key)) continue;
      const entry = found.get(key);
      if (entry) entry.rowCount += 1;
      else found.set(key, { key, name, rowCount: 1 });
    }
  }
  return [...found.values()];
}
