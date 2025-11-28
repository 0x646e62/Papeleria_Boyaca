// src/pages/CartPage.tsx
import { Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { createPedido } from "@/services/pedidoService";
import { AUTH_CONFIG } from "@/utils/constants";
import { DetallePedido } from "@/types";

export default function CartPage() {
  const { items, addToCart, decreaseFromCart, removeFromCart, clearCart } =
    useCart();
  const navigate = useNavigate();

  const total = items.reduce(
    (sum, i) => sum + i.producto.precio * i.cantidad,
    0
  );

  const finalizarPedido = async () => {
    try {
      // 1️⃣ Verificar si hay token
      const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
      if (!token) {
        toast.error("Debes iniciar sesión o registrarte para finalizar el pedido.");
        navigate("/login"); // 👉 redirigir a login/registro
        return;
      }

      // 2️⃣ Obtener usuario actual (ejemplo: guardado en localStorage)
      const userData = localStorage.getItem("user");
      if (!userData) {
        toast.error("No se pudo obtener el usuario actual.");
        return;
      }
      const user = JSON.parse(userData);

      // 3️⃣ Construir detalles del pedido (subtotal = precio * cantidad)
      const detalles: DetallePedido[] = items.map((i) => ({
        idProducto: i.producto.id,
        cantidad: i.cantidad,
        subtotal: i.producto.precio * i.cantidad,
      }));

      // 4️⃣ Crear pedido en backend
      const pedido = await createPedido({
        idUsuario: user.id,
        detalles,
      });

      toast.success(`🎉 Pedido #${pedido.id} finalizado correctamente`);
      clearCart(); // Vaciar carrito después de finalizar
    } catch (err: any) {
      toast.error("❌ Error al finalizar pedido: " + err.message);
    }
  };

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Carrito de compras</h1>
      {items.length === 0 ? (
        <p>Tu carrito está vacío.</p>
      ) : (
        <div>
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2">Producto</th>
                <th className="text-center p-2">Cantidad</th>
                <th className="text-right p-2">Precio</th>
                <th className="text-right p-2">Subtotal</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.producto.id} className="border-b">
                  <td className="p-2">{i.producto.nombre}</td>
                  <td className="p-2 text-center">
                    <div className="flex items-center justify-center gap-2">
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
                    </div>
                  </td>
                  <td className="p-2 text-right">${i.producto.precio}</td>
                  <td className="p-2 text-right">
                    ${i.producto.precio * i.cantidad}
                  </td>
                  <td className="p-2 text-right">
                    <button
                      onClick={() => removeFromCart(i.producto.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 font-bold text-right">Total: ${total}</p>
          <div className="flex gap-2 mt-4">
            <button
              onClick={clearCart}
              className="bg-coral text-white px-4 py-2 rounded"
            >
              Vaciar carrito
            </button>
            <button
              onClick={finalizarPedido}
              className="bg-turquoise text-white px-4 py-2 rounded"
            >
              Finalizar Compra
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
