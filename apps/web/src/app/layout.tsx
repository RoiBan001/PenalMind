import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Source_Serif_4 } from "next/font/google";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import "@penalmind/ui/tokens.css";
import "./globals.css";
import { Providers } from "./providers";

// next/font descarga las fuentes en build y las sirve desde la app (sin
// peticiones a Google en runtime). tokens.css las toma de estas variables.
const fuenteUi = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--pm-fuente-ui",
  display: "swap",
});
const fuenteLectura = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--pm-fuente-lectura",
  display: "swap",
});
const fuenteMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--pm-fuente-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "PenalMind", template: "%s · PenalMind" },
  description:
    "Plataforma LegalTech impulsada por IA para el análisis de expedientes en Derecho Penal Colombiano.",
};

// Unica excepcion a "solo tokens": <meta name="theme-color"> no admite
// variables CSS. Deben coincidir con --pm-lienzo (claro/oscuro).
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F5F7" },
    { media: "(prefers-color-scheme: dark)", color: "#111418" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: InitColorSchemeScript pone data-theme en
    // <html> antes de hidratar, segun la preferencia guardada o del sistema.
    <html
      lang="es-CO"
      className={`${fuenteUi.variable} ${fuenteLectura.variable} ${fuenteMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <InitColorSchemeScript attribute="data-theme" defaultMode="system" />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
