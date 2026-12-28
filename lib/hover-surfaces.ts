import { cn } from "@/lib/utils";

/** Transições + ressalto no hover (ver `app/globals.css`). */
export const hoverTransitionClass =
  "transition-[background-color,border-color,box-shadow,transform,color] duration-200 ease-out";

/** Card com faixa lateral e sombra 3D na cor do tema (ver `app/globals.css`). */
export const elevatedAccentCardClass =
  "app-elevated-card links-elevated-surface links-elevated-accent links-elevated-card";

export function elevatedAccentCardClassName(className?: string) {
  return cn(elevatedAccentCardClass, hoverTransitionClass, className);
}

/** Cards de gráficos do dashboard: fundo e sombra na cor da paleta ativa. */
export const dashboardChartCardClass =
  "dashboard-chart-card app-elevated-card links-elevated-surface links-elevated-accent links-elevated-card";

export function dashboardChartCardClassName(className?: string) {
  return cn(dashboardChartCardClass, hoverTransitionClass, className);
}

export const hoverRowClass = "hover-highlight-row";
export const hoverCardClass = "hover-highlight-card";
export const hoverSurfaceClass = "hover-highlight-surface";
export const hoverLinkClass = "hover-highlight-link";

/** Sombra 3D na cor do tema (QR Code). Intensifica no hover do card ou do próprio bloco. */
export const qrTheme3dClass = "qr-theme-3d";

/** Relevo 3D só ao passar o mouse (botões do rodapé do card). */
export const qrTheme3dOnHoverClass = "qr-theme-3d-on-hover";
