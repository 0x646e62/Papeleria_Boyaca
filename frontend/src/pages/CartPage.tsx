// src/pages/CartPage.tsx
import { useCart } from "../context/CartContext";

export default function CartPage() {
  const { items, removeFromCart, clearCart } = useCart();

  const total = items.reduce(
    (sum, i) => sum + i.producto.precio * i.cantidad,
    0
  );

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Carrito de compras</h1>
      {items.length === 0 ? (
        <p>Tu carrito está vacío.</p>
      ) : (
        <div>
          <ul className="divide-y">
            {items.map((i) => (
              <li key={i.producto.id} className="flex justify-between py-2">
                <span>
                  {i.producto.nombre} x {i.cantidad}
                </span>
                <button
                  onClick={() => removeFromCart(i.producto.id)}
                  className="text-red-500"
                >
                  Eliminar
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-4 font-bold">Total: ${total.toFixed(2)}</p>
          <button
            onClick={clearCart}
            className="mt-4 bg-coral text-white px-4 py-2 rounded"
          >
            Vaciar carrito
          </button>
        </div>
      )}
    </div>
  );
}
