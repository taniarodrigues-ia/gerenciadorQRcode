"use client";

import { useTheme } from "@/components/theme/theme-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { toast } from "@/lib/toast";
import { COLOR_SCHEME_LABELS, type ColorScheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { CheckIcon, PaletteIcon } from "lucide-react";

type ThemeToggleProps = {
  className?: string;
  /** Exibe rótulo "Tema" acima do botão (header). */
  showLabel?: boolean;
};

function SchemeSwatch({ scheme }: { scheme: ColorScheme }) {
  const isLima = scheme === "lima";
  return (
    <span
      className={cn(
        "size-2.5 shrink-0 rounded-full ring-1 ring-border",
        isLima ? "bg-[oklch(0.768_0.233_130.85)]" : "bg-foreground",
      )}
      aria-hidden
    />
  );
}

export function ThemeToggle({
  className,
  showLabel = false,
}: ThemeToggleProps) {
  const { mode, colorScheme, setMode, setColorScheme } = useTheme();

  const trigger = (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            aria-label="Abrir opções de tema"
            title="Tema e paleta"
            className="relative"
          >
            <PaletteIcon className="size-5" />
            <span className="pointer-events-none absolute right-1.5 bottom-1.5">
              <SchemeSwatch scheme={colorScheme} />
            </span>
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-2 text-foreground">
            <PaletteIcon className="size-4 text-muted-foreground" />
            Aparência
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Modo</DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() => {
              setMode("light");
              toast.info("Modo claro ativado.");
            }}
          >
            Claro
            {mode === "light" ? (
              <CheckIcon className="ml-auto size-4 text-primary" />
            ) : null}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              setMode("dark");
              toast.info("Modo escuro ativado.");
            }}
          >
            Escuro
            {mode === "dark" ? (
              <CheckIcon className="ml-auto size-4 text-primary" />
            ) : null}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Paleta</DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() => {
              setColorScheme("neutro");
              toast.info("Paleta Neutro (padrão) ativada.");
            }}
          >
            <span className="flex items-center gap-2">
              <SchemeSwatch scheme="neutro" />
              {COLOR_SCHEME_LABELS.neutro}
            </span>
            {colorScheme === "neutro" ? (
              <CheckIcon className="ml-auto size-4 text-primary" />
            ) : null}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              setColorScheme("lima");
              toast.info("Paleta Lima ativada.");
            }}
          >
            <span className="flex items-center gap-2">
              <SchemeSwatch scheme="lima" />
              {COLOR_SCHEME_LABELS.lima}
            </span>
            {colorScheme === "lima" ? (
              <CheckIcon className="ml-auto size-4 text-primary" />
            ) : null}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  if (!showLabel) {
    return <div className={className}>{trigger}</div>;
  }

  return (
    <div className={cn("flex flex-col items-end gap-2", className)}>
      <Label className="text-foreground">Tema</Label>
      {trigger}
    </div>
  );
}
