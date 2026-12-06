import { cn } from "@/lib/utils";

export type FieldCalloutVariant = "error" | "warning" | "success" | "info";

type FieldCalloutProps = {
  id?: string;
  message: string;
  variant?: FieldCalloutVariant;
  className?: string;
};

const iconStyles: Record<FieldCalloutVariant, string> = {
  error: "bg-red-600",
  warning: "bg-amber-500",
  success: "bg-emerald-600",
  info: "bg-zinc-700 dark:bg-zinc-500",
};

function CalloutIcon({ variant }: { variant: FieldCalloutVariant }) {
  return (
    <span
      className={cn(
        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm text-[11px] font-bold text-white",
        iconStyles[variant],
      )}
      aria-hidden
    >
      !
    </span>
  );
}

/** Aviso ancorado logo abaixo do campo (estilo balão com seta). */
export function FieldCallout({
  id,
  message,
  variant = "error",
  className,
}: FieldCalloutProps) {
  return (
    <div id={id} role="alert" className={cn("relative z-10 pt-2", className)}>
      <span
        aria-hidden
        className="absolute top-0 left-6 h-0 w-0 border-x-8 border-b-8 border-x-transparent border-b-white drop-shadow-sm dark:border-b-zinc-900"
      />
      <div
        className={cn(
          "flex items-start gap-2.5 rounded-lg border border-zinc-200/80 bg-white px-3 py-2.5 text-sm leading-snug text-zinc-900 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100",
          variant === "error" && "text-red-900 dark:text-red-200",
          variant === "warning" && "text-amber-950 dark:text-amber-100",
          variant === "success" && "text-emerald-950 dark:text-emerald-100",
        )}
      >
        <CalloutIcon variant={variant} />
        <p>{message}</p>
      </div>
    </div>
  );
}
