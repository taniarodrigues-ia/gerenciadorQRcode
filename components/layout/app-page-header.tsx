import Link from "next/link";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AppPageHeaderProps = {
  active?: "new" | "list";
};

export function AppPageHeader({ active }: AppPageHeaderProps) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
          QR Link Manager
        </p>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Gerenciador de links com QR Code
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3 sm:justify-end">
        <ThemeToggle showLabel />
        <nav className="flex gap-2" aria-label="Navegação principal">
          <Button
            variant={active === "list" ? "secondary" : "outline"}
            size="lg"
            nativeButton={false}
            render={<Link href="/links" />}
          >
            Todos os links
          </Button>
          <Button
            size="lg"
            variant={active === "new" ? "default" : "default"}
            nativeButton={false}
            render={<Link href="/links/new" />}
            className={cn(active !== "new" && "opacity-100")}
          >
            Criar link
          </Button>
        </nav>
      </div>
    </header>
  );
}
