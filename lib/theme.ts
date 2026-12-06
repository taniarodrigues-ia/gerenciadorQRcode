export const THEME_STORAGE_KEY = "qr-links-theme";

export type Theme = "light" | "dark";

export function isTheme(value: string | null | undefined): value is Theme {
  return value === "light" || value === "dark";
}

export function getPreferredTheme(): Theme {
  return "light";
}
