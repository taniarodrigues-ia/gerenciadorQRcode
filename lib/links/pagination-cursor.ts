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

/** Base64url sem `Buffer` — seguro no cliente (paginação). */
function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  const base64 =
    typeof btoa !== "undefined"
      ? btoa(binary)
      : Buffer.from(bytes).toString("base64");
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/u, "");
}

function fromBase64Url(value: string): Uint8Array {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary =
    typeof atob !== "undefined"
      ? atob(padded)
      : Buffer.from(padded, "base64").toString("binary");
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

export function encodeLinksPageCursor(cursor: LinksPageCursor): string {
  const json = JSON.stringify(cursor);
  return toBase64Url(new TextEncoder().encode(json));
}

export function decodeLinksPageCursor(value: string): LinksPageCursor | null {
  try {
    const json = new TextDecoder().decode(fromBase64Url(value));
    const parsed: unknown = JSON.parse(json);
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
