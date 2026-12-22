import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { ThemeScript, ThemeSync } from "@/components/theme";
import { BRAND_DESCRIPTION, BRAND_NAME, BRAND_OPEN_GRAPH, BRAND_TAGLINE } from "@/lib/brand";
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

const DEFAULT_TITLE = `${BRAND_NAME} · ${BRAND_TAGLINE.replace(/\.$/, "")}`;

export const metadata: Metadata = {
  applicationName: BRAND_NAME,
  title: { default: DEFAULT_TITLE, template: `%s | ${BRAND_NAME}` },
  description: BRAND_DESCRIPTION,
  openGraph: { ...BRAND_OPEN_GRAPH, title: DEFAULT_TITLE, description: BRAND_DESCRIPTION },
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
      </body>
    </html>
  );
}
