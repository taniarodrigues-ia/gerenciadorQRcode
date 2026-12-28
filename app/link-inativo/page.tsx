import type { Metadata } from "next";
import { PublicLinkStatusPage } from "@/components/public/public-link-status-page";

export const metadata: Metadata = {
  title: "Link indisponível | QR Links",
  robots: { index: false, follow: false },
};

export default function LinkInativoPage() {
  return (
    <PublicLinkStatusPage
      introTitle="Link indisponível"
      introDescription="Este QR code não está encaminhando para o destino principal."
      eyebrow="Acesso desativado"
      detail="O QR code ainda pode ser lido, mas o destino foi desativado. Se você gerencia este link, reative-o ou atualize o endereço de redirecionamento no painel."
    />
  );
}
