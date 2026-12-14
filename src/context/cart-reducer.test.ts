import { describe, expect, it } from "vitest";

import { cartReducer, EMPTY_CART } from "@/context/cart-reducer";

describe("Carrito de VESTA", () => {
  it("suma cantidades cuando se repite el mismo producto y tamaño", () => {
    const first = cartReducer(EMPTY_CART, { type: "add", productId: "pizza-bosque", variantId: "mediana", quantity: 1 });
    const second = cartReducer(first, { type: "add", productId: "pizza-bosque", variantId: "mediana", quantity: 2 });
    expect(second.items).toEqual([{ productId: "pizza-bosque", variantId: "mediana", quantity: 3 }]);
  });

  it("conserva por separado dos tamaños del mismo producto", () => {
    const first = cartReducer(EMPTY_CART, { type: "add", productId: "pizza-bosque", variantId: "mediana", quantity: 1 });
    const second = cartReducer(first, { type: "add", productId: "pizza-bosque", variantId: "familiar", quantity: 1 });
    expect(second.items).toHaveLength(2);
  });

  it("quita la línea si su cantidad llega a cero", () => {
    const state = cartReducer(EMPTY_CART, { type: "add", productId: "pizza-bosque", variantId: "mediana", quantity: 1 });
    const next = cartReducer(state, { type: "quantity", productId: "pizza-bosque", variantId: "mediana", quantity: 0 });
    expect(next.items).toEqual([]);
  });

  it("limita las observaciones a 500 caracteres", () => {
    const next = cartReducer(EMPTY_CART, { type: "observations", value: "a".repeat(520) });
    expect(next.observations).toHaveLength(500);
  });
});
