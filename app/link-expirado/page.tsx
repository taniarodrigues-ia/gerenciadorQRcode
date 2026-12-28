import type { Metadata } from "next";
import { PublicLinkStatusPage } from "@/components/public/public-link-status-page";

export const metadata: Metadata = {
  title: "Link expirado | QR Links",
  robots: { index: false, follow: false },
};

export default function LinkExpiradoPage() {
  return (
    <PublicLinkStatusPage
      introTitle="Link expirado"
      introDescription="A validade deste QR code já terminou."
      eyebrow="Prazo encerrado"
      detail="A data limite deste QR code já passou. Se você precisa que o acesso volte a funcionar, estenda a validade ou crie um novo link no gerenciador."
    />
  );
}
