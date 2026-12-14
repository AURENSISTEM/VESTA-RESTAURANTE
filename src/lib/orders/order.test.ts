import { describe, expect, it } from "vitest";

import {
  buildOrderMessage,
  checkoutSchema,
  EMPTY_CHECKOUT_FORM,
  getOrderTotals,
  getWhatsAppOrderUrl,
} from "@/lib/orders/order";

const validForm = {
  name: "Laura",
  phone: "+57 300 123 4567",
  address: "Calle 10 # 5-20",
  neighborhood: "Sector Centro",
  instructions: "Portería",
  payment: "efectivo" as const,
  notes: "Sin notas adicionales",
};

const lines = [{ name: "Margherita", variant: "Mediana · ejemplo", quantity: 2, unitPrice: 28000 }];

describe("Checkout de VESTA", () => {
  it("exige nombre, teléfono, dirección y barrio", () => {
    const result = checkoutSchema.safeParse(EMPTY_CHECKOUT_FORM);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.path[0])).toEqual(
        expect.arrayContaining(["name", "phone", "address", "neighborhood"]),
      );
    }
  });

  it("rechaza caracteres de teléfono no admitidos", () => {
    expect(checkoutSchema.safeParse({ ...validForm, phone: "300<script>" }).success).toBe(false);
  });

  it("mantiene domicilio y total por confirmar cuando la tarifa es null", () => {
    expect(getOrderTotals(56000, null)).toEqual({ subtotal: 56000, deliveryFee: null, total: null });
    const message = buildOrderMessage(lines, validForm, "", null);
    expect(message).toContain("Domicilio: por confirmar");
    expect(message).toContain("Total: por confirmar, incluye domicilio pendiente");
  });

  it("calcula el total solo cuando existe una tarifa configurada", () => {
    expect(getOrderTotals(56000, 7000).total).toBe(63000);
  });

  it("estructura productos, cantidades, subtotal, entrega y pago en español", () => {
    const message = buildOrderMessage(lines, validForm, "Poco picante", null);
    expect(message).toContain("• 2 × Margherita (Mediana · ejemplo)");
    expect(message).toContain("Subtotal: $ 56.000");
    expect(message).toContain("Nombre: Laura");
    expect(message).toContain("Dirección: Calle 10 # 5-20");
    expect(message).toContain("Barrio / sector: Sector Centro");
    expect(message).toContain("Método de pago: Efectivo");
    expect(message).toContain("Observaciones del carrito: Poco picante");
  });

  it("no genera enlace de WhatsApp mientras falte el número", () => {
    expect(getWhatsAppOrderUrl("Pedido", "")).toBeNull();
  });

  it("codifica el mensaje cuando el número sí está configurado", () => {
    const url = getWhatsAppOrderUrl("Hola VESTA", "573001234567");
    expect(url).toBe("https://wa.me/573001234567?text=Hola%20VESTA");
  });
});
