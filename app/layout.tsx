/**
 * Layout raiz: é a moldura carregada em todas as páginas do CAA.
 * Aqui ficam a fonte, os metadados e o arquivo de estilos compartilhado.
 */

import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "CAA", template: "%s | CAA" },
  description:
    "Comunicação Aumentativa e Alternativa com PECS, trilhas e estudo guiado.",
  applicationName: "CAA",
  icons: { icon: "/brand/logo-caa.png", apple: "/brand/logo-caa.png" },
};

export const viewport: Viewport = {
  themeColor: "#f7fbff",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={nunito.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
