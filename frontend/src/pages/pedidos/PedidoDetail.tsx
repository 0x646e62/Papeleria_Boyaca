// src/pages/pedidos/PedidoDetail.tsx
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getPedido } from "@/services/pedidoService";
import { PedidoEnriquecido } from "@/types";
import { Icon } from "@/ui/icons";

export default function PedidoDetail() {
  const { id } = useParams();
  const [pedido, setPedido] = useState<PedidoEnriquecido | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      getPedido(Number(id))
        .then(setPedido)
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-gray-500">
        <Icon name="spinner" className="animate-spin mr-2" /> Cargando pedido...
      </div>
    );
  }

  if (!pedido) {
    return (
      <div className="p-6 text-center text-gray-500">
        <Icon name="warn" className="inline mr-2 text-coral" /> Pedido no encontrado
      </div>
    );
  }

  return (
    <div className="bg-whitepure rounded-2xl shadow-card p-6 font-inter">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-turquoise">
          Detalle del pedido #{pedido.id}
        </h1>
        <Link
          to="/admin/pedidos"
          className="flex items-center gap-2 bg-lightgray text-charcoal px-4 py-2 rounded-lg hover:bg-gray-300 transition"
        >
          <Icon name="chevronLeft" /> Volver
        </Link>
      </div>

      {/* Info general */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <p><strong>Usuario:</strong> {pedido.usuarioNombre ?? pedido.idUsuario}</p>
        <p><strong>Total:</strong> ${pedido.total}</p>
        <p><strong>Estado:</strong> {pedido.estado}</p>
        <p><strong>Fecha:</strong> {new Date(pedido.fechaCreacion).toLocaleString()}</p>
      </div>

      {/* Detalles */}
      <h2 className="text-lg font-semibold mb-2">Productos del pedido</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-turquoise text-white">
            <tr>
              <th className="py-3 px-4 text-left">Producto</th>
              <th className="py-3 px-4 text-left">Cantidad</th>
              <th className="py-3 px-4 text-left">Precio unitario</th>
              <th className="py-3 px-4 text-left">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {pedido.detalles.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-4 text-gray-500 italic">
                  No hay productos en este pedido.
                </td>
              </tr>
            ) : (
              pedido.detalles.map((d) => (
                <tr key={d.idDetalle} className="border-t hover:bg-lavender/20">
                  <td className="py-3 px-4">{d.productoNombre}</td>
                  <td className="py-3 px-4">{d.cantidad}</td>
                  <td className="py-3 px-4">${d.precioUnitario}</td>
                  <td className="py-3 px-4">${d.subtotal}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
