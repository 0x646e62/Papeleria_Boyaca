// src/components/CartSidebar.tsx
import { useCart } from "@/context/CartContext";

export default function CartSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { items, removeFromCart, clearCart } = useCart();

  const total = items.reduce(
    (sum, i) => sum + i.producto.precio * i.cantidad,
    0
  );

  return (
    <div
      className={`fixed top-0 right-0 h-full w-80 bg-white shadow-lg transform transition-transform ${
        open ? "translate-x-0" : "translate-x-full"
      }`}
    >
      <div className="p-4 flex justify-between items-center border-b">
        <h2 className="text-lg font-bold">Carrito</h2>
        <button onClick={onClose} className="text-gray-500">✕</button>
      </div>
      <div className="p-4 flex-1 overflow-y-auto">
        {items.length === 0 ? (
          <p>Tu carrito está vacío.</p>
        ) : (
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
        )}
      </div>
      <div className="p-4 border-t">
        <p className="font-bold">Total: ${total.toFixed(2)}</p>
        <button
          onClick={clearCart}
          className="mt-2 w-full bg-coral text-white py-2 rounded"
        >
          Vaciar carrito
        </button>
      </div>
    </div>
  );
}
