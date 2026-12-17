import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Kit de Ventas Inmobiliario", template: "%s | Kit de Ventas Inmobiliario" },
  description: "Fichas, catálogo y textos de venta para agentes inmobiliarios independientes.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        <main className="mx-auto flex max-w-xl flex-col gap-6 p-4">{children}</main>
      </body>
    </html>
  );
}
