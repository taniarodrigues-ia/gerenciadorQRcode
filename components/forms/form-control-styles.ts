import { cn } from "@/lib/utils";

/** Altura única para inputs simples, compostos e selects do formulário de link. */
export const formControlHeightClass = "h-10";

export function formCompoundShellClass({
  emphasis,
}: {
  emphasis?: "default" | "success" | "error";
} = {}) {
  return cn(
    "flex w-full overflow-hidden rounded-lg border border-input bg-background text-sm shadow-xs transition-colors",
    formControlHeightClass,
    "focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
    emphasis === "success" &&
      "border-emerald-500 focus-within:border-emerald-500 focus-within:ring-emerald-500/20",
    emphasis === "error" &&
      "border-destructive focus-within:border-destructive focus-within:ring-destructive/20",
  );
}

export const formCompoundPrefixClass =
  "flex h-full max-w-[58%] shrink-0 items-center border-r border-input bg-muted/40 px-3 font-mono text-sm text-muted-foreground sm:max-w-[65%]";

export const formCompoundInputClass =
  "h-full min-w-0 flex-1 border-0 bg-transparent px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none";

export const formSimpleInputClass = cn(formControlHeightClass, "shadow-xs");
