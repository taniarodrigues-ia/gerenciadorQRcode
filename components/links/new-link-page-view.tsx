import Link from "next/link";
import { CreateLinkForm } from "@/components/forms/create-link-form";
import type { TagOption } from "@/components/forms/tag-multi-select";
import { PageIntro } from "@/components/layout/page-intro";
import { Button } from "@/components/ui/button";
import { elevatedAccentCardClassName } from "@/lib/hover-surfaces";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type NewLinkPageViewProps = {
  tags: TagOption[];
  shortLinkPrefix: string;
};

export function NewLinkPageView({
  tags,
  shortLinkPrefix,
}: NewLinkPageViewProps) {
  return (
    <div className="mx-auto flex w-full min-w-0 max-w-3xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
      <PageIntro
        title="Novo link"
        description="Cadastre o destino. Após salvar, exibimos o QR Code do link encurtado."
        actions={
          <Button
            variant="outline"
            size="lg"
            nativeButton={false}
            render={<Link href="/links" />}
          >
            Voltar para links
          </Button>
        }
      />

      <Card
        className={cn(
          elevatedAccentCardClassName(),
          "ring-0 [--card-spacing:--spacing(6)] !overflow-visible",
        )}
      >
        <CardHeader className="border-b pb-5">
          <CardTitle className="text-lg font-semibold">
            Detalhes do link
          </CardTitle>
          <CardDescription className="max-w-2xl text-sm leading-relaxed">
            Informe título, destino e slug. Depois de salvar, mostramos o QR
            Code. Campos marcados com asterisco são obrigatórios.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <CreateLinkForm
            tags={tags}
            shortLinkPrefix={shortLinkPrefix}
            variant="page"
            mode="create"
          />
        </CardContent>
      </Card>
    </div>
  );
}
