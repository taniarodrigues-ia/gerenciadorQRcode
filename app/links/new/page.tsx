import { Suspense } from "react";
import { NewLinkFormLoader } from "@/components/forms/new-link-form-loader";
import { NewLinkFormSkeleton } from "@/components/forms/new-link-form-skeleton";
import { AppPageHeader } from "@/components/layout/app-page-header";

export const metadata = {
  title: "Novo link | QR Link Manager",
  description: "Cadastre um link curto para gerar QR Code.",
};

export default function NewLinkPage() {
  return (
    <div className="min-h-full bg-zinc-100 px-4 py-10 text-zinc-900 sm:px-6 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto w-full max-w-lg">
        <AppPageHeader active="new" />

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
