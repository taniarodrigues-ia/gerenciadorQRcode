import { CreateLinkForm } from "@/components/forms/create-link-form";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Novo link | QR Link Manager",
  description: "Cadastre um link curto para gerar QR Code.",
};

export default async function NewLinkPage() {
  const supabase = await createClient();
  const { data: tags } = await supabase
    .from("tags")
    .select("id, name")
    .order("name", { ascending: true });

  return (
    <div className="min-h-full bg-zinc-100 px-4 py-10 text-zinc-900 sm:px-6">
      <div className="mx-auto w-full max-w-lg">
        <header className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-500">
            QR Link Manager
          </p>
          <p className="mt-2 text-sm text-zinc-600">
            Gerenciador de links com QR Code
          </p>
        </header>

        <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
              Novo link para QR Code
            </h1>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Cadastre o destino. Na próxima etapa exibiremos o QR Code deste
              link encurtado.
            </p>
          </div>

          <CreateLinkForm tags={tags ?? []} />
        </section>
      </div>
    </div>
  );
}
