import { getLinkExpirationStatus } from "@/lib/links/link-status";

export function formatUrlHostPath(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.host}${parsed.pathname}${parsed.search}`;
  } catch {
    return url;
  }
}

export function formatExpirationBadgeLabel(expiresAt: string | null): string {
  const status = getLinkExpirationStatus(expiresAt);
  if (status === "none") return "Sem expiração";
  if (status === "expired") return "Expirado";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" }).format(
    new Date(expiresAt!),
  );
}
