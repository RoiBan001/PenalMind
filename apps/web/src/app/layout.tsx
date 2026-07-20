import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "PenalMind",
  description:
    "Plataforma LegalTech impulsada por IA para el análisis de expedientes en Derecho Penal Colombiano.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-neutral-50 text-neutral-900 font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
