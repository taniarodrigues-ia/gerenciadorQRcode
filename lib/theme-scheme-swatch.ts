import type { ColorScheme } from "@/lib/theme";

/** Cor de amostra fixa para o menu de paletas (independente do modo claro/escuro). */
export const COLOR_SCHEME_SWATCH_CLASS: Record<ColorScheme, string> = {
  neutro: "bg-foreground",
  lima: "bg-[oklch(0.768_0.233_130.85)]",
  ciano: "bg-[oklch(0.715_0.143_215)]",
  esmeralda: "bg-[oklch(0.696_0.17_162.48)]",
  "laranja-claro": "bg-[oklch(0.82_0.14_58)]",
};
