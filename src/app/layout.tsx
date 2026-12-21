import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { ThemeScript, ThemeSync } from "@/components/theme";
import { THEME_COLOR } from "@/lib/theme";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Kit de Ventas Inmobiliario", template: "%s | Kit de Ventas Inmobiliario" },
  description:
    "Convierte tus fotos de WhatsApp en una ficha web editorial, textos listos para redes y flyers descargables en 30 segundos.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // data-theme lo fija ThemeScript antes de pintar; suppressHydrationWarning acepta ese cambio.
    <html lang="es" className={`${fraunces.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <head>
        {/* Va antes del script, que actualiza su color según el tema. */}
        <meta name="theme-color" content={THEME_COLOR.light} suppressHydrationWarning />
        <ThemeScript />
      </head>
      <body className="min-h-dvh overflow-x-clip bg-paper font-sans text-ink antialiased">
        <ThemeSync />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
