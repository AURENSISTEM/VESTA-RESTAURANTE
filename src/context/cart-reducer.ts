export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  observations: string;
}

export const EMPTY_CART: CartState = { items: [], observations: "" };

export type CartAction =
  | { type: "hydrate"; state: CartState }
  | { type: "add"; productId: string; variantId: string; quantity: number }
  | { type: "quantity"; productId: string; variantId: string; quantity: number }
  | { type: "remove"; productId: string; variantId: string }
  | { type: "observations"; value: string }
  | { type: "clear" };

function isSameLine(item: CartItem, productId: string, variantId: string) {
  return item.productId === productId && item.variantId === variantId;
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "hydrate":
      return action.state;
    case "add": {
      const quantity = Math.max(1, Math.min(20, Math.floor(action.quantity)));
      const exists = state.items.some((item) => isSameLine(item, action.productId, action.variantId));
      const items = exists
        ? state.items.map((item) =>
            isSameLine(item, action.productId, action.variantId)
              ? { ...item, quantity: Math.min(20, item.quantity + quantity) }
              : item,
          )
        : [...state.items, { productId: action.productId, variantId: action.variantId, quantity }];
      return { ...state, items };
    }
    case "quantity": {
      if (action.quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((item) => !isSameLine(item, action.productId, action.variantId)),
        };
      }
      return {
        ...state,
        items: state.items.map((item) =>
          isSameLine(item, action.productId, action.variantId)
            ? { ...item, quantity: Math.min(20, Math.floor(action.quantity)) }
            : item,
        ),
      };
    }
    case "remove":
      return {
        ...state,
        items: state.items.filter((item) => !isSameLine(item, action.productId, action.variantId)),
      };
    case "observations":
      return { ...state, observations: action.value.slice(0, 500) };
    case "clear":
      return EMPTY_CART;
  }
}
