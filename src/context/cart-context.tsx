import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";

import { getProductById, type Product, type ProductVariant } from "@/data/catalog";
import { cartReducer, EMPTY_CART, type CartState } from "@/context/cart-reducer";

const STORAGE_KEY = "vesta-cart-v1";

export interface CartLine {
  product: Product;
  variant: ProductVariant;
  quantity: number;
  lineTotal: number;
}

interface CartContextValue {
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  observations: string;
  isReady: boolean;
  addItem: (productId: string, variantId: string, quantity?: number) => void;
  setQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeItem: (productId: string, variantId: string) => void;
  setObservations: (value: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readStoredCart(): CartState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_CART;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return EMPTY_CART;
    const candidate = parsed as { items?: unknown; observations?: unknown };
    if (!Array.isArray(candidate.items)) return EMPTY_CART;

    const items = candidate.items.flatMap((value: unknown) => {
      if (!value || typeof value !== "object") return [];
      const item = value as { productId?: unknown; variantId?: unknown; quantity?: unknown };
      if (
        typeof item.productId !== "string" ||
        typeof item.variantId !== "string" ||
        typeof item.quantity !== "number"
      ) {
        return [];
      }
      const product = getProductById(item.productId);
      if (!product?.variants.some((variant) => variant.id === item.variantId)) return [];
      return [
        {
          productId: item.productId,
          variantId: item.variantId,
          quantity: Math.max(1, Math.min(20, Math.floor(item.quantity))),
        },
      ];
    });

    return {
      items,
      observations: typeof candidate.observations === "string" ? candidate.observations.slice(0, 500) : "",
    };
  } catch {
    return EMPTY_CART;
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, EMPTY_CART);
  const [readyState, setReady] = useReducer(() => true, false);

  useEffect(() => {
    dispatch({ type: "hydrate", state: readStoredCart() });
    setReady();
  }, []);

  useEffect(() => {
    if (!readyState) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // El carrito sigue funcionando en memoria si el navegador bloquea el almacenamiento.
    }
  }, [readyState, state]);

  const lines = useMemo(
    () =>
      state.items.flatMap((item) => {
        const product = getProductById(item.productId);
        const variant = product?.variants.find((candidate) => candidate.id === item.variantId);
        if (!product || !variant) return [];
        return [
          {
            product,
            variant,
            quantity: item.quantity,
            lineTotal: product ? variant.price * item.quantity : 0,
          },
        ];
      }),
    [state.items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: lines.reduce((sum, line) => sum + line.lineTotal, 0),
      observations: state.observations,
      isReady: readyState,
      addItem: (productId, variantId, quantity = 1) =>
        dispatch({ type: "add", productId, variantId, quantity }),
      setQuantity: (productId, variantId, quantity) =>
        dispatch({ type: "quantity", productId, variantId, quantity }),
      removeItem: (productId, variantId) => dispatch({ type: "remove", productId, variantId }),
      setObservations: (value) => dispatch({ type: "observations", value }),
      clearCart: () => dispatch({ type: "clear" }),
    }),
    [lines, readyState, state.observations],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart debe usarse dentro de CartProvider");
  return context;
}
