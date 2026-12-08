import { isColorScheme, type ColorScheme } from "@/lib/theme";

/** Atributo no `<html>` (evita colisão com a propriedade CSS `color-scheme`). */
export const PALETTE_DATA_ATTR = "data-palette";

export function readPaletteFromDocument(): ColorScheme {
  if (typeof document === "undefined") {
    return "neutro";
  }

  const raw = document.documentElement.getAttribute(PALETTE_DATA_ATTR);
  return isColorScheme(raw) ? raw : "neutro";
}

export function applyPaletteToDocument(colorScheme: ColorScheme) {
  if (typeof document === "undefined") {
    return;
  }

  document.documentElement.setAttribute(PALETTE_DATA_ATTR, colorScheme);
}
