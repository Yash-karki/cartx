import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ActionStack, CartLinkedList, ProductInventory } from "../dataStructures.js";
import { createProduct, checkoutCart, fetchProducts } from "../api/client.js";

const StoreContext = createContext(null);

const INITIAL_PRODUCTS = [
  {
    id: "p-aurora",
    name: "Aurora Wireless Headphones",
    price: 249,
    image:
      "https://images.unsplash.com/photo-1518444028784-466f39c5290a?auto=format&fit=crop&w=600&q=80",
    description: "Spatial audio, adaptive noise cancellation, 30-hour battery life.",
    quantity: 15,
  },
  {
    id: "p-lumen",
    name: "Lumen Smart Watch",
    price: 329,
    image:
      "https://images.unsplash.com/photo-1544117519-31a4b719223d?auto=format&fit=crop&w=600&q=80",
    description: "Titanium build, ECG, VO2, and dual-band GPS with sapphire glass.",
    quantity: 20,
  },
  {
    id: "p-silk",
    name: "Silk Ultrabook Sleeve",
    price: 119,
    image:
      "https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&w=600&q=80",
    description: "Handcrafted Italian leather with magnetic snap and microfibre lining.",
    quantity: 35,
  },
  {
    id: "p-nova",
    name: "Nova Desk Lamp",
    price: 189,
    image:
      "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=600&q=80",
    description: "Qi charging pad, ambient light sensors, and 64 million colour gradients.",
    quantity: 12,
  },
];

const DISCOUNT_CODES = {
  DISCOUNT10: {
    code: "DISCOUNT10",
    label: "10% off",
    type: "percent",
    value: 0.1,
  },
  LUXE50: {
    code: "LUXE50",
    label: "$50 off",
    type: "flat",
    value: 50,
  },
};

const createSnapshot = (state) => ({
  inventory: state.inventory.clone(),
  cart: state.cart.clone(),
  discount: { ...state.discount },
  status: state.status,
  error: state.error,
});

const calculateTotals = (inventory, cart, discount) => {
  const cartItems = [];
  let subtotal = 0;

  cart.toArray().forEach((item) => {
    const product = inventory.get(item.productId);
    if (!product) return;
    const lineTotal = product.price * item.quantity;
    subtotal += lineTotal;
    cartItems.push({
      ...product,
      quantity: item.quantity,
      available: product.quantity,
      lineTotal,
    });
  });

  let discountValue = 0;
  if (discount?.type === "percent") {
    discountValue = subtotal * discount.value;
  } else if (discount?.type === "flat") {
    discountValue = discount.value;
  }

  const total = Math.max(subtotal - discountValue, 0);

  return {
    items: cartItems,
    subtotal,
    discount: Math.min(discountValue, subtotal),
    total,
  };
};

const initialiseState = () => {
  const inventory = new ProductInventory(INITIAL_PRODUCTS);
  const cart = new CartLinkedList();
  const discount = { code: "", type: null, value: 0, label: "" };

  return {
    inventory,
    cart,
    discount,
    totals: calculateTotals(inventory, cart, discount),
    lastCheckout: null,
    status: "idle",
    error: null,
  };
};

export function StoreProvider({ children }) {
  const [state, setState] = useState(() => initialiseState());
  const undoStackRef = useRef(new ActionStack());
  const redoStackRef = useRef(new ActionStack());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    fetchProducts()
      .then((data) => {
        if (!isMounted) return;
        setState((prev) => {
          const inventory = new ProductInventory(data.products);
          const totals = calculateTotals(inventory, prev.cart, prev.discount);
          return {
            ...prev,
            inventory,
            totals,
            status: "idle",
            error: null,
          };
        });
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Failed to load products:", err);
        setError("Failed to load products. Using fallback data.");
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const updateState = useCallback((mutator, { pushHistory = true } = {}) => {
    setState((previous) => {
      const previousSnapshot = createSnapshot(previous);
      const workingState = createSnapshot(previous);
      mutator(workingState);

      const totals = calculateTotals(
        workingState.inventory,
        workingState.cart,
        workingState.discount,
      );

      if (pushHistory) {
        undoStackRef.current.push(previousSnapshot);
        redoStackRef.current.clear();
      }

      return {
        ...workingState,
        totals,
        lastCheckout: null,
      };
    });
  }, []);

  const addProductToInventory = useCallback(
    async (productInput) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await createProduct(productInput);
        updateState(
          ({ inventory }) => {
            inventory.add(response.product);
          },
          { pushHistory: true },
        );
        return response.product;
      } catch (err) {
        console.error("Failed to create product:", err);
        setError(err.message || "Failed to create product.");
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [updateState],
  );

  const updateProduct = useCallback((productId, updates) => {
    updateState(({ inventory }) => {
      inventory.update(productId, updates);
    });
  }, [updateState]);

  const addToCart = useCallback((productId) => {
    updateState(({ cart }) => {
      cart.add(productId);
    });
  }, [updateState]);

  const decrementFromCart = useCallback((productId) => {
    updateState(({ cart }) => {
      cart.decrement(productId);
    });
  }, [updateState]);

  const removeFromCart = useCallback((productId) => {
    updateState(({ cart }) => {
      cart.remove(productId);
    });
  }, [updateState]);

  const clearCart = useCallback(() => {
    updateState(({ cart }) => {
      cart.clear();
    });
  }, [updateState]);

  const applyDiscount = useCallback((code) => {
    const key = code.trim().toUpperCase();
    const coupon = DISCOUNT_CODES[key];
    updateState((draft) => {
      if (coupon) {
        draft.discount = { ...coupon };
      } else {
        draft.discount = { code: key, type: null, value: 0, label: "" };
      }
    });
    return Boolean(DISCOUNT_CODES[key]);
  }, [updateState]);

  const resetDiscount = useCallback(() => {
    updateState((draft) => {
      draft.discount = { code: "", type: null, value: 0, label: "" };
    });
  }, [updateState]);

  const checkout = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    let checkoutData = null;
    try {
      const cartItems = state.cart.toArray();
      if (cartItems.length === 0) {
        throw new Error("Cart is empty");
      }

      const response = await checkoutCart(cartItems);

      setState((previous) => {
        const previousSnapshot = createSnapshot(previous);
        undoStackRef.current.push(previousSnapshot);
        redoStackRef.current.clear();

        const updatedInventory = new ProductInventory(response.products);
        const clearedCart = new CartLinkedList();
        const resetDiscount = { code: "", type: null, value: 0, label: "" };
        const totals = calculateTotals(updatedInventory, clearedCart, resetDiscount);

        checkoutData = {
          subtotal: previous.totals.subtotal,
          discount: previous.totals.discount,
          total: previous.totals.total,
          timestamp: new Date().toISOString(),
        };

        return {
          inventory: updatedInventory,
          cart: clearedCart,
          discount: resetDiscount,
          totals,
          lastCheckout: checkoutData.timestamp,
          status: "success",
          error: null,
        };
      });

      return checkoutData;
    } catch (err) {
      console.error("Checkout failed:", err);
      const errorMessage = err.message || "Checkout failed";
      setError(errorMessage);
      setState((prev) => ({ ...prev, status: "error", error: errorMessage }));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [state.cart]);

  const undo = useCallback(() => {
    if (undoStackRef.current.isEmpty()) return false;
    setState((current) => {
      const snapshot = undoStackRef.current.pop();
      redoStackRef.current.push(createSnapshot(current));
      const totals = calculateTotals(
        snapshot.inventory,
        snapshot.cart,
        snapshot.discount,
      );
      return {
        inventory: snapshot.inventory,
        cart: snapshot.cart,
        discount: snapshot.discount,
        totals,
        lastCheckout: null,
      };
    });
    return true;
  }, []);

  const redo = useCallback(() => {
    if (redoStackRef.current.isEmpty()) return false;
    setState((current) => {
      const snapshot = redoStackRef.current.pop();
      undoStackRef.current.push(createSnapshot(current));
      const totals = calculateTotals(
        snapshot.inventory,
        snapshot.cart,
        snapshot.discount,
      );
      return {
        inventory: snapshot.inventory,
        cart: snapshot.cart,
        discount: snapshot.discount,
        totals,
        lastCheckout: null,
      };
    });
    return true;
  }, []);

  const value = useMemo(
    () => ({
      state,
      isLoading,
      error,
      actions: {
        addProductToInventory,
        updateProduct,
        addToCart,
        decrementFromCart,
        removeFromCart,
        clearCart,
        applyDiscount,
        resetDiscount,
        checkout,
        undo,
        redo,
        clearError: () => setError(null),
      },
      history: {
        canUndo: !undoStackRef.current.isEmpty(),
        canRedo: !redoStackRef.current.isEmpty(),
      },
      coupons: DISCOUNT_CODES,
    }),
    [
      state,
      isLoading,
      error,
      addProductToInventory,
      updateProduct,
      addToCart,
      decrementFromCart,
      removeFromCart,
      clearCart,
      applyDiscount,
      resetDiscount,
      checkout,
      undo,
      redo,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used within StoreProvider");
  }
  return context;
};
