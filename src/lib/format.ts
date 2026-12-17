import type { Property } from "./schemas";

const SYMBOLS = { USD: "US$", PEN: "S/" } as const;

/** 245000 USD => "US$ 245,000" */
export function formatPrice({ price, currency }: Pick<Property, "price" | "currency">): string {
  const amount = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(price);
  return `${SYMBOLS[currency]} ${amount}`;
}

/** Enlace de WhatsApp, o null si el agente aún no configuró su número. */
export function whatsappLink(phone: string | null, message: string): string | null {
  if (!phone) return null;
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
