import { z } from "zod";

import { formatCOP, PAYMENT_METHODS, VESTA_CONFIG } from "@/config/vesta";

export const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre").max(80, "Máximo 80 caracteres"),
  phone: z
    .string()
    .trim()
    .min(7, "Escribe un teléfono válido")
    .max(20, "Máximo 20 caracteres")
    .regex(/^[+0-9()\s-]+$/, "Usa solo números, espacios y los signos + ( ) -"),
  address: z.string().trim().min(5, "Escribe la dirección de entrega").max(120, "Máximo 120 caracteres"),
  neighborhood: z.string().trim().min(2, "Escribe el barrio o sector").max(80, "Máximo 80 caracteres"),
  instructions: z.string().trim().max(300, "Máximo 300 caracteres"),
  payment: z.enum(["efectivo", "transferencia", "contraentrega"]),
  notes: z.string().trim().max(300, "Máximo 300 caracteres"),
});

export type CheckoutForm = z.infer<typeof checkoutSchema>;

export const EMPTY_CHECKOUT_FORM: CheckoutForm = {
  name: "",
  phone: "",
  address: "",
  neighborhood: "",
  instructions: "",
  payment: "efectivo",
  notes: "",
};

export interface OrderMessageLine {
  name: string;
  variant: string;
  quantity: number;
  unitPrice: number;
}

export function getOrderTotals(subtotal: number, deliveryFee: number | null = VESTA_CONFIG.deliveryFee) {
  return {
    subtotal,
    deliveryFee,
    total: deliveryFee === null ? null : subtotal + deliveryFee,
  };
}

export function buildOrderMessage(
  lines: OrderMessageLine[],
  form: CheckoutForm,
  observations: string,
  deliveryFee: number | null = VESTA_CONFIG.deliveryFee,
) {
  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const totals = getOrderTotals(subtotal, deliveryFee);
  const payment = PAYMENT_METHODS.find((method) => method.value === form.payment)?.label ?? form.payment;

  const products = lines
    .map(
      (line) =>
        `• ${line.quantity} × ${line.name} (${line.variant}) — ${formatCOP(line.unitPrice * line.quantity)}`,
    )
    .join("\n");

  return [
    "Hola, VESTA. Quiero consultar este pedido:",
    "",
    "PRODUCTOS",
    products,
    "",
    `Subtotal: ${formatCOP(totals.subtotal)}`,
    `Domicilio: ${totals.deliveryFee === null ? "por confirmar" : formatCOP(totals.deliveryFee)}`,
    `Total: ${totals.total === null ? "por confirmar, incluye domicilio pendiente" : formatCOP(totals.total)}`,
    "",
    "DATOS DE ENTREGA",
    `Nombre: ${form.name}`,
    `Teléfono: ${form.phone}`,
    `Dirección: ${form.address}`,
    `Barrio / sector: ${form.neighborhood}`,
    `Indicaciones: ${form.instructions || "Sin indicaciones"}`,
    `Método de pago: ${payment}`,
    `Notas: ${form.notes || "Sin notas"}`,
    `Observaciones del carrito: ${observations.trim() || "Sin observaciones"}`,
    "",
    "Entiendo que disponibilidad, precios, domicilio y tiempo de entrega deben ser confirmados por VESTA.",
  ].join("\n");
}

export function getWhatsAppOrderUrl(message: string, whatsappNumber: string = VESTA_CONFIG.whatsappNumber) {
  const digits = whatsappNumber.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : null;
}
