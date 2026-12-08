"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  applyPaletteToDocument,
  readPaletteFromDocument,
} from "@/lib/theme-dom";
import {
  getDefaultAppearance,
  isColorScheme,
  isTheme,
  readAppearanceFromStorage,
  serializeAppearance,
  type AppearancePreferences,
  type ColorScheme,
  type Theme,
  APPEARANCE_STORAGE_KEY,
  THEME_STORAGE_KEY,
} from "@/lib/theme";

const SERVER_APPEARANCE_SNAPSHOT = getDefaultAppearance();

let cachedClientAppearance: AppearancePreferences = SERVER_APPEARANCE_SNAPSHOT;

type ThemeContextValue = {
  /** Modo claro/escuro (compatível com Sonner e código existente). */
  theme: Theme;
  mode: Theme;
  colorScheme: ColorScheme;
  setTheme: (theme: Theme) => void;
  setMode: (mode: Theme) => void;
  setColorScheme: (colorScheme: ColorScheme) => void;
  toggleTheme: () => void;
  toggleMode: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const themeListeners = new Set<() => void>();

function notifyThemeListeners() {
  themeListeners.forEach((listener) => listener());
}

function applyAppearance(preferences: AppearancePreferences) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(preferences.mode);
  root.style.colorScheme = preferences.mode;
  applyPaletteToDocument(preferences.colorScheme);
}

function readAppearanceFromDom(): AppearancePreferences {
  if (typeof document === "undefined") {
    return SERVER_APPEARANCE_SNAPSHOT;
  }

  const mode = document.documentElement.classList.contains("dark")
    ? "dark"
    : "light";
  const colorScheme = readPaletteFromDocument();

  if (
    cachedClientAppearance.mode === mode &&
    cachedClientAppearance.colorScheme === colorScheme
  ) {
    return cachedClientAppearance;
  }

  cachedClientAppearance = {
    version: 1,
    mode,
    colorScheme,
  };
  return cachedClientAppearance;
}

function subscribeTheme(listener: () => void) {
  themeListeners.add(listener);
  return () => themeListeners.delete(listener);
}

function persistAppearance(preferences: AppearancePreferences) {
  applyAppearance(preferences);
  cachedClientAppearance = preferences;
  try {
    localStorage.setItem(
      APPEARANCE_STORAGE_KEY,
      serializeAppearance(preferences),
    );
    localStorage.setItem(THEME_STORAGE_KEY, preferences.mode);
  } catch {
    // ignorar
  }
  notifyThemeListeners();
}

function patchAppearance(patch: Partial<AppearancePreferences>) {
  const current = readAppearanceFromDom();
  const next: AppearancePreferences = {
    version: 1,
    mode: patch.mode ?? current.mode,
    colorScheme: patch.colorScheme ?? current.colorScheme,
  };
  persistAppearance(next);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const appearance = useSyncExternalStore(
    subscribeTheme,
    readAppearanceFromDom,
    () => SERVER_APPEARANCE_SNAPSHOT,
  );

  useEffect(() => {
    const stored = readAppearanceFromStorage();
    const dom = readAppearanceFromDom();
    if (stored.mode !== dom.mode || stored.colorScheme !== dom.colorScheme) {
      persistAppearance(stored);
      return;
    }
    // Garante atributo da paleta após hidratação (ex.: troca para Laranja claro).
    applyAppearance(dom);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: appearance.mode,
      mode: appearance.mode,
      colorScheme: appearance.colorScheme,
      setTheme: (mode) => {
        if (isTheme(mode)) {
          patchAppearance({ mode });
        }
      },
      setMode: (mode) => {
        if (isTheme(mode)) {
          patchAppearance({ mode });
        }
      },
      setColorScheme: (colorScheme) => {
        if (isColorScheme(colorScheme)) {
          patchAppearance({ colorScheme });
        }
      },
      toggleTheme: () => {
        const current = readAppearanceFromDom();
        patchAppearance({
          mode: current.mode === "dark" ? "light" : "dark",
        });
      },
      toggleMode: () => {
        const current = readAppearanceFromDom();
        patchAppearance({
          mode: current.mode === "dark" ? "light" : "dark",
        });
      },
    }),
    [appearance.mode, appearance.colorScheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme deve ser usado dentro de ThemeProvider");
  }
  return ctx;
}
