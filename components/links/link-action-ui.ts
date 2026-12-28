import { buttonVariants } from "@/components/ui/button";
import {
  hoverTransitionClass,
  qrTheme3dOnHoverClass,
} from "@/lib/hover-surfaces";
import { cn } from "@/lib/utils";

/** Botões de ação na tabela (QR, editar, excluir). */
export function linkTableActionClassName(className?: string) {
  return cn(
    buttonVariants({ variant: "outline", size: "sm" }),
    "h-9 shrink-0 gap-1.5 whitespace-nowrap hover:border-ring/35 hover:bg-muted/70 hover:shadow-sm",
    hoverTransitionClass,
    className,
  );
}

/** Botão “QR Code” no rodapé do card (modo grade). */
export function linkCardFooterQrClassName(className?: string) {
  return cn(
    buttonVariants({ variant: "outline", size: "sm" }),
    "h-10 gap-2 rounded-xl border-border/80 bg-background/90 px-4 font-medium",
    hoverTransitionClass,
    qrTheme3dOnHoverClass,
    className,
  );
}

/** Ícones de ação no rodapé do card (modo grade) — mesmo efeito 3D dos botões principais. */
export function linkCardFooterIconClassName(className?: string) {
  return cn(
    buttonVariants({ variant: "outline", size: "icon" }),
    "size-10 shrink-0 rounded-xl border-border/80 bg-background/90",
    hoverTransitionClass,
    qrTheme3dOnHoverClass,
    className,
  );
}

/** @deprecated Rodapé antigo em grade — use linkCardFooterQrClassName. */
export function linkCardTileClassName(className?: string) {
  return cn(
    buttonVariants({ variant: "outline", size: "sm" }),
    "h-auto min-h-[3.25rem] w-full min-w-0 flex-col gap-1 py-2 text-[11px] font-normal hover:border-ring/35 hover:bg-muted/70 hover:shadow-sm [&_svg]:size-3.5",
    hoverTransitionClass,
    className,
  );
}
