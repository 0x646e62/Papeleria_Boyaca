// src/context/CartContext.tsx
import { createContext, useContext, useState } from "react";
import { CartItem, Producto } from "@/types";

interface CartContextType {
  items: CartItem[];
  addToCart: (producto: Producto) => void;
  decreaseFromCart: (id: number) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getCount: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);

  const addToCart = (producto: Producto) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.producto.id === producto.id);
      if (existing) {
        return prev.map((i) =>
          i.producto.id === producto.id
            ? { ...i, cantidad: i.cantidad + 1 }
            : i
        );
      }
      return [...prev, { producto, cantidad: 1 }];
    });
  };

  const decreaseFromCart = (id: number) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.producto.id === id ? { ...i, cantidad: i.cantidad - 1 } : i
        )
        .filter((i) => i.cantidad > 0) // elimina si llega a 0
    );
  };

  const removeFromCart = (id: number) => {
    setItems((prev) => prev.filter((i) => i.producto.id !== id));
  };

  const clearCart = () => setItems([]);

  const getTotal = () =>
    items.reduce((sum, i) => sum + i.producto.precio * i.cantidad, 0);

  const getCount = () =>
    items.reduce((sum, i) => sum + i.cantidad, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        decreaseFromCart,
        removeFromCart,
        clearCart,
        getTotal,
        getCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
};
