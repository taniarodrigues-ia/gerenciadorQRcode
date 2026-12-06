import Link from "next/link";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

type AppPageHeaderProps = {
  active?: "new" | "list";
};

const navLinkClass =
  "rounded-lg px-3 py-1.5 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:focus-visible:ring-zinc-100/15";

export function AppPageHeader({ active }: AppPageHeaderProps) {
  return (
    <header className="relative mb-8">
      <div className="mb-4 flex flex-col items-stretch gap-3 sm:absolute sm:top-0 sm:right-0 sm:mb-0 sm:items-end">
        <div className="flex justify-end">
          <ThemeToggle />
        </div>
        <nav
          className="flex justify-center gap-1 sm:justify-end"
          aria-label="Navegação principal"
        >
          <Link
            href="/links/new"
            className={cn(
              navLinkClass,
              active === "new"
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-zinc-600 hover:bg-zinc-200/80 dark:text-zinc-400 dark:hover:bg-zinc-800",
            )}
          >
            Novo link
          </Link>
          <Link
            href="/links"
            className={cn(
              navLinkClass,
              active === "list"
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-zinc-600 hover:bg-zinc-200/80 dark:text-zinc-400 dark:hover:bg-zinc-800",
            )}
          >
            Todos os links
          </Link>
        </nav>
      </div>
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-500 dark:text-zinc-400">
          QR Link Manager
        </p>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Gerenciador de links com QR Code
        </p>
      </div>
    </header>
  );
}
