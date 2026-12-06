export type LinksPageCursor = {
  createdAt: string;
  id: string;
};

export function linksPageCursorFromItem(item: {
  createdAt: string;
  id: string;
}): LinksPageCursor {
  return { createdAt: item.createdAt, id: item.id };
}

export function encodeLinksPageCursor(cursor: LinksPageCursor): string {
  return Buffer.from(JSON.stringify(cursor), "utf8").toString("base64url");
}

export function decodeLinksPageCursor(value: string): LinksPageCursor | null {
  try {
    const parsed: unknown = JSON.parse(
      Buffer.from(value, "base64url").toString("utf8"),
    );
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "createdAt" in parsed &&
      "id" in parsed &&
      typeof (parsed as LinksPageCursor).createdAt === "string" &&
      typeof (parsed as LinksPageCursor).id === "string"
    ) {
      return parsed as LinksPageCursor;
    }
  } catch {
    // cursor inválido na URL
  }
  return null;
}

/** Próximo bloco (ordem created_at desc, id desc). */
export function postgrestKeysetAfterFilter(cursor: LinksPageCursor): string {
  return `or(created_at.lt.${cursor.createdAt},and(created_at.eq.${cursor.createdAt},id.lt.${cursor.id}))`;
}

/** Bloco anterior (mesma ordem desc; filtro no conjunto “mais novo” que o cursor). */
export function postgrestKeysetBeforeFilter(cursor: LinksPageCursor): string {
  return `or(created_at.gt.${cursor.createdAt},and(created_at.eq.${cursor.createdAt},id.gt.${cursor.id}))`;
}
