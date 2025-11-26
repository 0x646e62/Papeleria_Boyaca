import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getPedidosByUsuario } from "@/services/pedidoService";

export default function PerfilClientePage() {
  const { user, loading: authLoading, logout } = useAuth();
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarPedidos = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const data = await getPedidosByUsuario(Number(user.sub));
        setPedidos(data);
      } catch (error) {
        console.error("Error al cargar pedidos del cliente:", error);
      } finally {
        setLoading(false);
      }
    };
    cargarPedidos();
  }, [user]);

  if (authLoading || loading) {
    return <p className="p-6">Cargando perfil...</p>;
  }

  if (!user) {
    return (
      <div className="p-6">
        <p className="text-gray-500">Debes iniciar sesión para ver tu perfil.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-[var(--color-turquoise)]">
          Mi Perfil
        </h1>
        <button
          onClick={logout}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Cerrar sesión
        </button>
      </div>

      <div className="bg-white shadow rounded-lg p-4">
        <p><strong>ID Usuario:</strong> {user.sub}</p>
        <p><strong>Rol:</strong> {user.role}</p>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Historial de Pedidos</h2>
        {pedidos.length === 0 ? (
          <p className="text-gray-500">No tienes pedidos registrados.</p>
        ) : (
          <div className="space-y-4">
            {pedidos.map((p) => (
              <div
                key={p.idPedido}
                className="border rounded-lg p-4 shadow bg-white"
              >
                <h3 className="text-lg font-semibold mb-2">
                  Pedido #{p.idPedido}
                </h3>
                <p><strong>Estado:</strong> {p.estado}</p>
                <p><strong>Total:</strong> ${p.total}</p>
                <p><strong>Fecha:</strong> {new Date(p.fechaCreacion).toLocaleString()}</p>

                <h4 className="mt-3 font-semibold">Detalles:</h4>
                <ul className="list-disc ml-6">
                  {p.detalles.map((d: any) => (
                    <li key={d.idDetalle}>
                      Producto {d.idProducto} — Cantidad: {d.cantidad} — Subtotal: ${d.subtotal}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
