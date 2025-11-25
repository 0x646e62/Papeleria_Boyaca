import { useCart } from "@/context/CartContext";
import { Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

export default function CartSidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { items, addToCart, decreaseFromCart, removeFromCart, clearCart } =
    useCart();

  const total = items.reduce(
    (sum, i) => sum + i.producto.precio * i.cantidad,
    0
  );

  return (
    <>
      {/* Overlay oscuro detrás del sidebar */}
      {open && (
        <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 right-0 h-full w-80 bg-white shadow-lg transform transition-transform z-50 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="p-4 flex justify-between items-center border-b">
          <h2 className="text-lg font-bold">Carrito</h2>
          <button onClick={onClose} className="text-gray-500">
            ✕
          </button>
        </div>

        <div className="p-4 flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <p>Tu carrito está vacío.</p>
          ) : (
            <ul className="divide-y">
              {items.map((i) => (
                <li
                  key={i.producto.id}
                  className="flex justify-between items-center py-2"
                >
                  <div className="flex flex-col">
                    <span className="font-medium">{i.producto.nombre}</span>
                    <span className="text-sm text-gray-500">
                      ${i.producto.precio.toFixed(2)} x {i.cantidad} = $
                      {(i.producto.precio * i.cantidad).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => decreaseFromCart(i.producto.id)}
                      className="px-2 bg-gray-200 rounded"
                    >
                      -
                    </button>
                    <span>{i.cantidad}</span>
                    <button
                      onClick={() => addToCart(i.producto)}
                      className="px-2 bg-gray-200 rounded"
                    >
                      +
                    </button>
                    <button
                      onClick={() => removeFromCart(i.producto.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="p-4 border-t space-y-2">
          <p className="font-bold">Total: ${total.toFixed(2)}</p>
          <button
            onClick={clearCart}
            className="w-full bg-coral text-white py-2 rounded"
          >
            Vaciar carrito
          </button>
          <Link
            to="/carrito"
            onClick={onClose}
            className="block text-center w-full bg-turquoise text-white py-2 rounded hover:bg-turquoise/90"
          >
            Ver carrito completo
          </Link>
        </div>
      </div>
    </>
  );
}
