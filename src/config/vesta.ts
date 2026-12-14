// Configuración editorial y operativa de VESTA.
// Los valores vacíos o null son PENDIENTES reales: no sustituir por datos inventados.

export const VESTA_CONFIG = {
  brand: "VESTA",
  descriptor: "RESTAURANTE",
  tagline: "EL PLACER DE SER",

  // PENDIENTE: escribir solo dígitos con indicativo de país, por ejemplo "57...".
  // Mientras esté vacío, la web no mostrará un enlace de WhatsApp ni simulará envíos.
  whatsappNumber: "573155044506",

  // PENDIENTE: URL pública completa de Instagram, por ejemplo "https://instagram.com/...".
  instagramUrl: "https://www.instagram.com/vesta_restaurante/",

  // PENDIENTE: tarifa en COP. null muestra "Domicilio por confirmar" y no calcula un total final.
  deliveryFee: null as number | null,

  // Datos operativos pendientes de confirmación comercial.
  contact: {
    phone: "315 504 4506",
    email: "buenoalmeidaoscarfernando@gmail.com",
    address: null as string | null,
    schedule: null as string | null,
    coverage: "Mesa de los Santos y Los Santos, Santander",
  },

  promotion: {
    title: "Un momento para volver",
    discount: "10%",
    description:
      "Promoción ilustrativa para una próxima compra al mencionar a VESTA en Instagram y solicitar el cupón por WhatsApp.",
    terms:
      "Promoción de ejemplo. Términos, vigencia, condiciones, vigencia del cupón y disponibilidad están pendientes de aprobación comercial. No es un descuento automático.",
  },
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

export function formatCOP(value: number) {
  return currencyFormatter.format(value);
}
