import { z } from "zod";

const tagIdSchema = z.string().uuid();

export function parseTagFilterParams(
  raw: string | string[] | undefined,
): string[] {
  if (raw === undefined) return [];

  const values = Array.isArray(raw) ? raw : [raw];
  const ids: string[] = [];

  for (const item of values) {
    const trimmed = item.trim();
    if (!trimmed) continue;
    const parsed = tagIdSchema.safeParse(trimmed);
    if (parsed.success && !ids.includes(parsed.data)) {
      ids.push(parsed.data);
    }
  }

  return ids;
}

export function filterKnownTagIds(
  tagIds: string[],
  tags: { id: string }[],
): string[] {
  if (tagIds.length === 0) return [];
  const known = new Set(tags.map((tag) => tag.id));
  return tagIds.filter((id) => known.has(id));
}
