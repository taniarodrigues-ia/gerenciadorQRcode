import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const padDatePart = (part: number) => String(part).padStart(2, "0");

/** Valor para `<input type="datetime-local" />` no fuso do usuário. */
export function toDatetimeLocalValue(date: Date): string {
  return `${toDateInputValue(date)}T${toTimeInputValue(date)}`;
}

/** Valor para `<input type="date" />` no fuso local. */
export function toDateInputValue(date: Date): string {
  return `${date.getFullYear()}-${padDatePart(date.getMonth() + 1)}-${padDatePart(date.getDate())}`;
}

/** Valor para `<input type="time" />` (sem segundos). */
export function toTimeInputValue(date: Date): string {
  return `${padDatePart(date.getHours())}:${padDatePart(date.getMinutes())}`;
}

export function getAppBaseUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  if (fromEnv) return fromEnv;
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

/** Prefixo exibido no formulário antes do slug (link curto público). */
export function getShortLinkPrefix(): string {
  return `${getAppBaseUrl()}/r/`;
}

export function stripShortLinkPrefixForInput(
  value: string,
  prefix: string,
): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;

  if (trimmed.startsWith(prefix)) {
    return trimmed.slice(prefix.length);
  }

  const fromPath = trimmed.match(/\/r\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/i);
  if (fromPath?.[1]) {
    return fromPath[1].toLowerCase();
  }

  return trimmed.replace(/^\/+/, "").toLowerCase();
}
