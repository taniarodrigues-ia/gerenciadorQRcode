import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import "./globals.css";

// Só aparece no link curto exibido depois de salvar, então não precisa
// competir com o carregamento inicial da página.
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  title: "QR Links",
  description: "Gerenciador de links curtos para QR Code",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
