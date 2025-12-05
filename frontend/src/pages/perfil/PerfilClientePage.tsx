// src/pages/perfil/PerfilClientePage.tsx
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getPedidosByUsuario } from "@/services/pedidoService";
import { Pedido } from "@/types";
import { formatFecha } from "@/utils/date"; // 👈 nuevo helper

export default function PerfilClientePage() {
  const { user, loading: authLoading, logout } = useAuth();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);

  // 🔹 Filtros
  const [fechaInicio, setFechaInicio] = useState<string>("");
  const [fechaFin, setFechaFin] = useState<string>("");
  const [estado, setEstado] = useState<string>("");

  useEffect(() => {
    const cargarPedidos = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const pedidosData = await getPedidosByUsuario(user.id);
        setPedidos(pedidosData);
      } catch (error) {
        console.error("Error al cargar pedidos del cliente:", error);
      } finally {
        setLoading(false);
      }
    };
    cargarPedidos();
  }, [user]);

  // 🔹 Aplicar filtros en memoria
  const pedidosFiltrados = pedidos.filter((p) => {
    const fechaPedido = formatFecha(p.fechaCreacion);

    const cumpleFechaInicio = fechaInicio
      ? fechaPedido >= new Date(fechaInicio)
      : true;

    const cumpleFechaFin = fechaFin
      ? fechaPedido <= new Date(fechaFin)
      : true;

    const cumpleEstado = estado
      ? p.estado?.toUpperCase() === estado.toUpperCase()
      : true;

    return cumpleFechaInicio && cumpleFechaFin && cumpleEstado;
  });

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
      {/* Encabezado */}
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

      {/* Información del usuario */}
      <div className="bg-white shadow rounded-lg p-6">
        <p className="text-lg font-semibold">Correo electrónico</p>
        <p className="text-gray-600">{user.email}</p>
      </div>

      {/* Filtros */}
      <div className="bg-gray-50 p-4 rounded-lg shadow space-y-4">
        <h2 className="text-lg font-semibold">Filtros de búsqueda</h2>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex flex-col">
            <label className="text-sm text-gray-600">Fecha inicio</label>
            <input
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              className="border rounded px-2 py-1"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-sm text-gray-600">Fecha fin</label>
            <input
              type="date"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
              className="border rounded px-2 py-1"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-sm text-gray-600">Estado</label>
            <select
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
              className="border rounded px-2 py-1"
            >
              <option value="">Todos</option>
              <option value="PENDIENTE">Pendiente</option>
              <option value="EN_PROCESO">En proceso</option>
              <option value="ENTREGADO">Entregado</option>
              <option value="CANCELADO">Cancelado</option>
            </select>
          </div>
        </div>
      </div>

      {/* Historial de pedidos */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Historial de Pedidos</h2>
        {pedidosFiltrados.length === 0 ? (
          <p className="text-gray-500">
            No se encontraron pedidos con los filtros seleccionados.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pedidosFiltrados.map((p) => (
              <div
                key={p.id}
                className="border rounded-lg shadow bg-white p-4 flex flex-col"
              >
                <h3 className="text-lg font-semibold mb-2">Pedido #{p.id}</h3>
                <p><strong>Estado:</strong> {p.estado}</p>
                <p><strong>Total:</strong> ${p.total}</p>
                <p>
                  <strong>Fecha:</strong>{" "}
                  {formatFecha(p.fechaCreacion).toLocaleDateString()}
                </p>
                <button
                  onClick={() => console.log("Abrir detalle pedido", p.id)}
                  className="mt-auto bg-[var(--color-turquoise)] text-white px-3 py-1 rounded"
                >
                  Ver detalle
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
