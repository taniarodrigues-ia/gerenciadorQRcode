import { APP_TIME_ZONE } from "@/lib/app-time-zone";

export type LinkExpirationStatus = "none" | "active" | "expired";

export function getLinkExpirationStatus(
  expiresAt: string | null,
  now = Date.now(),
): LinkExpirationStatus {
  if (!expiresAt) return "none";
  return new Date(expiresAt).getTime() <= now ? "expired" : "active";
}

export function formatLinkDateTime(iso: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: APP_TIME_ZONE,
  }).format(new Date(iso));
}

export function getExpirationDisplay(expiresAt: string | null): {
  label: string;
  tone: "neutral" | "warning" | "danger";
} {
  const status = getLinkExpirationStatus(expiresAt);
  if (status === "none") {
    return { label: "Sem expiração", tone: "neutral" };
  }
  if (status === "expired") {
    return { label: "Expirado", tone: "danger" };
  }
  return {
    label: formatLinkDateTime(expiresAt!),
    tone: "warning",
  };
}
