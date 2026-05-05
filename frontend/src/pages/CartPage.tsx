import { useEffect } from "react";
import { Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { createPedido } from "@/services/pedidoService";
import { AUTH_CONFIG } from "@/utils/constants";
import { DetallePedido } from "@/types";

export default function CartPage() {
  const { items, addToCart, decreaseFromCart, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  const total = items.reduce((sum, i) => sum + i.producto.precio * i.cantidad, 0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const finalizarPedido = async () => {
    try {
      const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
      if (!token) {
        toast.error("Debes iniciar sesión para finalizar el pedido.");
        navigate("/login");
        return;
      }
      const userData = localStorage.getItem(AUTH_CONFIG.USER_KEY);
      if (!userData) {
        toast.error("No se pudo obtener el usuario actual.");
        return;
      }
      const user = JSON.parse(userData);
      const detalles: DetallePedido[] = items.map((i) => ({
        idProducto: i.producto.id,
        cantidad: i.cantidad,
        subtotal: i.producto.precio * i.cantidad,
      }));
      const pedido = await createPedido({ idUsuario: user.id, detalles });
      toast.success(`🎉 Pedido #${pedido.id} registrado`);
      clearCart();
      navigate("/");
    } catch (err: any) {
      toast.error("❌ Error al finalizar pedido: " + err.message);
    }
  };

  const fmt = (n: number) =>
    new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(n);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6 text-[var(--color-charcoal)]">
        Carrito de compras
      </h1>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-gray-400">
          <Trash2 size={48} className="text-gray-300" />
          <p className="text-lg">Tu carrito está vacío.</p>
          <button
            onClick={() => navigate("/catalogo")}
            className="mt-2 px-6 py-2 bg-[var(--color-turquoise)] text-white rounded-lg text-sm font-medium hover:opacity-90 transition"
          >
            Ver productos
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">

          {/* ── Tabla desktop ── */}
          <div className="hidden sm:block bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600" colSpan={2}>
                    Producto
                  </th>
                  <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">Cantidad</th>
                  <th className="text-right px-4 py-3 text-sm font-semibold text-gray-600">Precio</th>
                  <th className="text-right px-4 py-3 text-sm font-semibold text-gray-600">Subtotal</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {items.map((i) => {
                  const subtotal = i.producto.precio * i.cantidad;
                  return (
                    <tr key={i.producto.id} className="hover:bg-gray-50 transition">
                      {/* Imagen miniatura */}
                      <td className="pl-4 py-3 w-14">
                        <img
                          src={i.producto.imagenUrl || "/assets/DefaultProducto.png"}
                          alt={i.producto.nombre}
                          onError={(e) => { (e.target as HTMLImageElement).src = "/assets/DefaultProducto.png"; }}
                          className="w-10 h-10 object-contain rounded-lg border border-gray-100 bg-white"
                        />
                      </td>
                      <td className="pr-4 py-3 text-sm font-medium text-gray-800">
                        {i.producto.nombre}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => decreaseFromCart(i.producto.id)}
                            className="w-7 h-7 bg-gray-100 hover:bg-gray-200 rounded font-bold transition"
                          >
                            -
                          </button>
                          <span className="w-6 text-center text-sm">{i.cantidad}</span>
                          <button
                            onClick={() => addToCart(i.producto)}
                            className="w-7 h-7 bg-gray-100 hover:bg-gray-200 rounded font-bold transition"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-gray-600">
                        {fmt(i.producto.precio)}
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-semibold text-[var(--color-coral)]">
                        {fmt(subtotal)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => removeFromCart(i.producto.id)}
                          className="text-red-400 hover:text-red-600 transition"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* ── Cards móvil ── */}
          <div className="sm:hidden flex flex-col gap-3">
            {items.map((i) => {
              const subtotal = i.producto.precio * i.cantidad;
              return (
                <div key={i.producto.id} className="bg-white rounded-xl shadow-sm p-4 flex gap-3">
                  {/* Imagen */}
                  <img
                    src={i.producto.imagenUrl || "/assets/DefaultProducto.png"}
                    alt={i.producto.nombre}
                    onError={(e) => { (e.target as HTMLImageElement).src = "/assets/DefaultProducto.png"; }}
                    className="w-16 h-16 object-contain rounded-lg border border-gray-100 bg-white shrink-0"
                  />

                  {/* Info + controles */}
                  <div className="flex-1 flex flex-col gap-2 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <span className="font-medium text-sm text-gray-800 line-clamp-2">
                        {i.producto.nombre}
                      </span>
                      <button
                        onClick={() => removeFromCart(i.producto.id)}
                        className="text-red-400 hover:text-red-600 transition shrink-0"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => decreaseFromCart(i.producto.id)}
                          className="w-7 h-7 bg-gray-100 hover:bg-gray-200 rounded font-bold transition text-sm"
                        >
                          -
                        </button>
                        <span className="w-5 text-center text-sm">{i.cantidad}</span>
                        <button
                          onClick={() => addToCart(i.producto)}
                          className="w-7 h-7 bg-gray-100 hover:bg-gray-200 rounded font-bold transition text-sm"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-semibold text-[var(--color-coral)] text-sm">
                        {fmt(subtotal)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ── Resumen y acciones ── */}
          <div className="bg-white rounded-xl shadow-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xl font-bold text-[var(--color-charcoal)]">
              Total: <span className="text-[var(--color-coral)]">{fmt(total)}</span>
            </p>
            <div className="flex gap-3 flex-col sm:flex-row">
              <button
                onClick={clearCart}
                className="px-5 py-2.5 border border-red-300 text-red-500 hover:bg-red-50 rounded-lg text-sm font-medium transition"
              >
                Vaciar carrito
              </button>
              <button
                onClick={finalizarPedido}
                className="px-5 py-2.5 bg-[var(--color-turquoise)] hover:opacity-90 text-white rounded-lg text-sm font-medium transition"
              >
                Finalizar compra
              </button>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}