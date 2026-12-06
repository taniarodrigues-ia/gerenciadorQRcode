import Link from "next/link";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

type AppPageHeaderProps = {
  active?: "new" | "list";
};

const navButtonBase =
  "inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:focus-visible:ring-zinc-100/15";

export function AppPageHeader({ active }: AppPageHeaderProps) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-zinc-500 dark:text-zinc-400">
          QR Link Manager
        </p>
        <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
          Gerenciador de links com QR Code
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        <ThemeToggle />
        <nav className="flex gap-2" aria-label="Navegação principal">
          <Link
            href="/links"
            className={cn(
              navButtonBase,
              active === "list"
                ? "border border-zinc-200 bg-white text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                : "border border-transparent bg-transparent text-zinc-600 hover:bg-zinc-200/70 dark:text-zinc-400 dark:hover:bg-zinc-800",
            )}
          >
            Todos os links
          </Link>
          <Link
            href="/links/new"
            className={cn(
              navButtonBase,
              active === "new"
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white",
            )}
          >
            Criar link
          </Link>
        </nav>
      </div>
    </header>
  );
}
