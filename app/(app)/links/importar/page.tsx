import { ImportLinksPage } from "@/components/links/import/import-links-page";

export const metadata = {
  title: "Importar links | QR Links",
  description: "Importe links de um arquivo CSV ou Excel.",
};

export default function ImportLinksRoute() {
  return <ImportLinksPage />;
}
