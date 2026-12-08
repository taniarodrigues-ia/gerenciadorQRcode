export const THEME_STORAGE_KEY = "qr-links-theme";

/** Preferências unificadas (modo + paleta) no localStorage. */
export const APPEARANCE_STORAGE_KEY = "qr-links-appearance";

export const APPEARANCE_STORAGE_VERSION = 1 as const;

export type Theme = "light" | "dark";

/** Neutro = padrão; demais paletas alinhadas ao customizer shadcn. */
export type ColorScheme =
  "neutro" | "lima" | "ciano" | "esmeralda" | "laranja-claro";

export type AppearancePreferences = {
  version: typeof APPEARANCE_STORAGE_VERSION;
  mode: Theme;
  colorScheme: ColorScheme;
};

export function isTheme(value: string | null | undefined): value is Theme {
  return value === "light" || value === "dark";
}

export function isColorScheme(
  value: string | null | undefined,
): value is ColorScheme {
  return (
    value === "neutro" ||
    value === "lima" ||
    value === "ciano" ||
    value === "esmeralda" ||
    value === "laranja-claro"
  );
}

export function getDefaultAppearance(): AppearancePreferences {
  return {
    version: APPEARANCE_STORAGE_VERSION,
    mode: "light",
    colorScheme: "neutro",
  };
}

export function getPreferredTheme(): Theme {
  return getDefaultAppearance().mode;
}

export function getPreferredColorScheme(): ColorScheme {
  return getDefaultAppearance().colorScheme;
}

export function parseAppearancePreferences(
  raw: string | null,
): AppearancePreferences {
  const fallback = getDefaultAppearance();
  if (!raw) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<AppearancePreferences>;
    if (
      parsed &&
      typeof parsed === "object" &&
      isTheme(parsed.mode) &&
      isColorScheme(parsed.colorScheme)
    ) {
      return {
        version: APPEARANCE_STORAGE_VERSION,
        mode: parsed.mode,
        colorScheme: parsed.colorScheme,
      };
    }
  } catch {
    // legado ou JSON inválido
  }

  if (isTheme(raw)) {
    return { ...fallback, mode: raw };
  }

  return fallback;
}

export function readAppearanceFromStorage(): AppearancePreferences {
  if (typeof window === "undefined") {
    return getDefaultAppearance();
  }

  try {
    const unified = localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (unified) {
      return parseAppearancePreferences(unified);
    }

    const legacyMode = localStorage.getItem(THEME_STORAGE_KEY);
    if (isTheme(legacyMode)) {
      return { ...getDefaultAppearance(), mode: legacyMode };
    }
  } catch {
    // ignorar
  }

  return getDefaultAppearance();
}

export function serializeAppearance(
  preferences: AppearancePreferences,
): string {
  return JSON.stringify({
    version: APPEARANCE_STORAGE_VERSION,
    mode: preferences.mode,
    colorScheme: preferences.colorScheme,
  });
}

export const COLOR_SCHEME_LABELS: Record<ColorScheme, string> = {
  neutro: "Neutro",
  lima: "Lima",
  ciano: "Ciano",
  esmeralda: "Esmeralda",
  "laranja-claro": "Laranja claro",
};

export const COLOR_SCHEMES = [
  "neutro",
  "lima",
  "ciano",
  "esmeralda",
  "laranja-claro",
] as const satisfies readonly ColorScheme[];

/** Valores válidos para o script inline de tema (evita drift com novas paletas). */
export const COLOR_SCHEME_ALLOWED_IN_SCRIPT = Object.fromEntries(
  COLOR_SCHEMES.map((scheme) => [scheme, 1]),
) as Record<ColorScheme, 1>;
