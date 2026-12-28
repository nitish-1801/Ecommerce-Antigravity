import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CART_STORAGE_KEY = 'atelier_cart';
const CartContext = createContext(null);

const readStoredCart = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(readStoredCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }, [items]);

  const addToCart = useCallback((product, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.product === product._id);
      const maxStock = Number(product.countInStock) || 0;
      if (maxStock <= 0) return prev;

      if (existing) {
        const nextQty = Math.min(existing.qty + qty, maxStock);
        return prev.map((item) =>
          item.product === product._id
            ? {
                ...item,
                qty: nextQty,
                price: product.price,
                countInStock: maxStock,
                image: product.imageUrl,
                name: product.title,
              }
            : item
        );
      }

      return [
        ...prev,
        {
          product: product._id,
          name: product.title,
          price: product.price,
          image: product.imageUrl,
          category: product.category,
          countInStock: maxStock,
          qty: Math.min(Math.max(qty, 1), maxStock),
        },
      ];
    });
  }, []);

  const updateQty = useCallback((productId, qty) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.product !== productId) return item;
        const clamped = Math.max(1, Math.min(Number(qty) || 1, item.countInStock || 99));
        return { ...item, qty: clamped };
      })
    );
  }, []);

  const removeFromCart = useCallback((productId) => {
    setItems((prev) => prev.filter((item) => item.product !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    return {
      itemCount,
      subtotal: Number(subtotal.toFixed(2)),
    };
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      itemCount: totals.itemCount,
      subtotal: totals.subtotal,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
    }),
    [items, totals, addToCart, updateQty, removeFromCart, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside a CartProvider');
  }
  return ctx;
};
