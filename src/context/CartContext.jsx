import {
  createContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import {
  getCart,
  addCartItem,
  removeCartItem,
  clearAllCartItem,
} from "../api/cart.api.js";

import { useAuth } from "./useAuth.js";

export const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch cart from backend
  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCartItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await getCart();
      setCartItems(data?.items ?? []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load cart.");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    let ignore = false;

    async function loadCart() {
      if (!isAuthenticated) {
        if (!ignore) {
          setCartItems([]);
          setLoading(false);
          setError("");
        }
        return;
      }

      if (!ignore) {
        setLoading(true);
        setError("");
      }

      try {
        const data = await getCart();
        if (!ignore) {
          setCartItems(data?.items ?? []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.response?.data?.message || "Failed to load cart.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadCart();

    return () => {
      ignore = true;
    };
  }, [isAuthenticated]);

  // Add product
  const addToCart = async (product, quantity = 1) => {
    if (!isAuthenticated) {
      throw new Error("Please login to add products to your cart.");
    }

    const productId = product.id ?? product._id;

    if (!productId) {
      throw new Error("Product ID is missing.");
    }

    if (Number(product.stock) <= 0) {
      throw new Error("Product is out of stock.");
    }

    const response = await addCartItem(productId, quantity);

    await fetchCart();

    return response;
  };

  // Remove product
  const removeFromCart = async (productId) => {
    await removeCartItem(productId);
    await fetchCart();
  };

  // Update quantity
  // Requires a backend update-quantity endpoint.
  const updateQuantity = async () => {
    throw new Error("Update quantity API is not available yet.");
  };

  // Clear cart
  const clearCart = async () => {
    try {
      await clearAllCartItem();
      setCartItems([]);
    } catch (error) {
      await fetchCart();
      throw error;
    }
  };

  // Cart count
  const cartCount = cartItems.reduce(
    (total, item) => total + Number(item.quantity ?? 0),
    0,
  );

  // Cart total
  const cartTotal = cartItems.reduce((total, item) => {
    const price = Number(item.product?.price ?? item.price ?? 0);

    return total + price * Number(item.quantity ?? 0);
  }, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        loading,
        error,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}