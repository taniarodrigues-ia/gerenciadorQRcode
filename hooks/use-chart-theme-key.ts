"use client";

import { useTheme } from "@/components/theme/theme-provider";

/** Força gráficos Recharts a redesenhar quando modo ou paleta mudam (CSS vars não atualizam sozinhas no SVG). */
export function useChartThemeKey(): string {
  const { mode, colorScheme } = useTheme();
  return `${mode}-${colorScheme}`;
}
