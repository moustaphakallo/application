import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'pocketshop-cart';

function readCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product, quantity = 1) => {
    if (!product || Number(product.stock) < 1) return;
    const productId = product.id || product._id;
    const stock = Number(product.stock);
    setItems((current) => {
      const existing = current.find((item) => item.productId === productId);
      if (!existing) {
        return [...current, {
          productId, name: product.name, price: Number(product.price),
          imageUrl: product.imageUrl, stock,
          quantity: Math.min(10, stock, Math.max(1, Number(quantity) || 1)),
        }];
      }
      return current.map((item) => item.productId === productId
        ? { ...item, stock, quantity: Math.min(10, stock, item.quantity + Math.max(1, Number(quantity) || 1)) }
        : item);
    });
  };

  const updateQuantity = (productId, quantity) => {
    setItems((current) => current.map((item) => item.productId === productId
      ? { ...item, quantity: Math.max(1, Math.min(10, Number(item.stock) || 10, Number(quantity) || 1)) }
      : item));
  };

  const removeItem = (productId) => setItems((current) => current.filter((item) => item.productId !== productId));
  const clearCart = () => setItems([]);
  const totalItems = items.reduce((total, item) => total + item.quantity, 0);
  const totalAmount = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const value = useMemo(() => ({
    items, addItem, updateQuantity, removeItem, clearCart, totalItems, totalAmount,
  }), [items, totalItems, totalAmount]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
