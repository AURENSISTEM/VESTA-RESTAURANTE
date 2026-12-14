import siteContent from "./site.json";

export const VESTA_CONFIG = {
  brand: "VESTA",
  descriptor: "RESTAURANTE",
  tagline: "EL PLACER DE SER",
  whatsappNumber: siteContent.whatsappNumber,
  instagramUrl: siteContent.instagramUrl,
  deliveryFee: siteContent.deliveryFee as number | null,
  contact: {
    phone: siteContent.phone,
    email: siteContent.email,
    address: null as string | null,
    schedule: siteContent.schedule || null,
    coverage: siteContent.coverage,
  },
  promotion: siteContent.promotion,
  popup: siteContent.popup,
} as const;

export const PAYMENT_METHODS = [
  { value: "efectivo", label: "Efectivo" },
  { value: "transferencia", label: "Transferencia" },
  { value: "contraentrega", label: "Pago contraentrega" },
] as const;

export const DEMO_NOTICE =
  "Contenido de demostración: productos, ingredientes, tamaños y precios son provisionales y están pendientes de validación comercial.";

const currencyFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});
export function formatCOP(value: number) { return currencyFormatter.format(value); }
