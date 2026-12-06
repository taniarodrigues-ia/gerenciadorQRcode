import { Suspense } from "react";
import { NewLinkFormLoader } from "@/components/forms/new-link-form-loader";
import { NewLinkFormSkeleton } from "@/components/forms/new-link-form-skeleton";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export const metadata = {
  title: "Novo link | QR Link Manager",
  description: "Cadastre um link curto para gerar QR Code.",
};

export default function NewLinkPage() {
  return (
    <div className="min-h-full bg-zinc-100 px-4 py-10 text-zinc-900 sm:px-6 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto w-full max-w-lg">
        <header className="relative mb-8">
          <div className="mb-4 flex justify-end sm:absolute sm:top-0 sm:right-0 sm:mb-0">
            <ThemeToggle />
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

        <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Novo link para QR Code
            </h1>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              Cadastre o destino. Na próxima etapa exibiremos o QR Code deste
              link encurtado.
            </p>
          </div>

          <Suspense fallback={<NewLinkFormSkeleton />}>
            <NewLinkFormLoader />
          </Suspense>
        </section>
      </div>
    </div>
  );
}
