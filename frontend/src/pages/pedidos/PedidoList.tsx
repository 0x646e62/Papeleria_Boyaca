import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { Icon } from "@/ui/icons";
import {
  getPedidos,
  updatePedidoEstado,
  cancelPedido,
} from "@/services/pedidoService";
import { PedidoEnriquecido, EstadoPedido } from "@/types";

function normalizeDate(value: string | number | undefined): Date | null {
  if (!value) return null;
  if (typeof value === "number")
    return new Date(value < 9999999999 ? value * 1000 : value);
  const d = new Date(
    value.includes(".")
      ? value.split(".")[0].replace(" ", "T")
      : value.replace(" ", "T"),
  );
  return isNaN(d.getTime()) ? null : d;
}

const ESTADO_COLORS: Record<string, string> = {
  PENDIENTE: "bg-yellow-100 text-yellow-700",
  PROCESANDO: "bg-blue-100 text-blue-700",
  ENVIADO: "bg-purple-100 text-purple-700",
  ENTREGADO: "bg-green-100 text-green-700",
  CANCELADO: "bg-red-100 text-red-600",
};

export default function PedidoList() {
  const [pedidos, setPedidos] = useState<PedidoEnriquecido[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [orderBy, setOrderBy] = useState<"id" | "estado" | "fecha">("id");
  const [orderDir, setOrderDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pedidoSel, setPedidoSel] = useState<PedidoEnriquecido | null>(null);
  const [accion, setAccion] = useState<"CANCELAR" | "ESTADO" | null>(null);
  const [nuevoEstado, setNuevoEstado] = useState<EstadoPedido>("PENDIENTE");

  useEffect(() => {
    getPedidos()
      .then(setPedidos)
      .catch(() => toast.error("Error al cargar pedidos ❌"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return pedidos;
    return pedidos.filter(
      (p) =>
        String(p.id).includes(q) ||
        p.estado.toLowerCase().includes(q) ||
        (p.usuarioNombre ?? "").toLowerCase().includes(q),
    );
  }, [pedidos, search]);

  const sorted = useMemo(
    () =>
      [...filtered].sort((a, b) => {
        let fa: number | string, fb: number | string;
        if (orderBy === "fecha") {
          fa = normalizeDate(a.fechaCreacion)?.getTime() ?? 0;
          fb = normalizeDate(b.fechaCreacion)?.getTime() ?? 0;
        } else if (orderBy === "estado") {
          fa = a.estado;
          fb = b.estado;
        } else {
          fa = a.id;
          fb = b.id;
        }
        const cmp =
          typeof fa === "number"
            ? fa - (fb as number)
            : String(fa).localeCompare(String(fb));
        return orderDir === "asc" ? cmp : -cmp;
      }),
    [filtered, orderBy, orderDir],
  );

  useEffect(() => setPage(1), [search, orderBy, orderDir]);
  const totalPages = Math.ceil(sorted.length / pageSize) || 1;
  const paginated = useMemo(
    () => sorted.slice((page - 1) * pageSize, page * pageSize),
    [sorted, page, pageSize],
  );

  const isFinal = (e: EstadoPedido) => e === "ENTREGADO" || e === "CANCELADO";

  const confirmarAccion = async () => {
    if (!pedidoSel || !accion) return;
    try {
      if (accion === "CANCELAR") {
        await cancelPedido(pedidoSel.id);
        setPedidos((p) =>
          p.map((x) =>
            x.id === pedidoSel.id ? { ...x, estado: "CANCELADO" } : x,
          ),
        );
        toast.success("Pedido cancelado 🗑️");
      } else {
        await updatePedidoEstado(pedidoSel.id, nuevoEstado);
        setPedidos((p) =>
          p.map((x) =>
            x.id === pedidoSel.id ? { ...x, estado: nuevoEstado } : x,
          ),
        );
        toast.success(`Estado → ${nuevoEstado} ✅`);
      }
    } catch {
      toast.error("Error en la acción ❌");
    } finally {
      setPedidoSel(null);
      setAccion(null);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-64 text-gray-500">
        <Icon name="spinner" className="animate-spin mr-2" />
        Cargando pedidos...
      </div>
    );

  return (
    <div className="bg-white rounded-2xl shadow-md p-4 sm:p-6">
      <Toaster position="top-right" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-turquoise">
          Lista de Pedidos
        </h1>
        <select
          value={pageSize}
          onChange={(e) => setPageSize(Number(e.target.value))}
          className="px-3 py-2 border rounded-lg self-start sm:self-auto"
        >
          <option value={5}>5 filas</option>
          <option value={10}>10 filas</option>
          <option value={20}>20 filas</option>
        </select>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <input
          type="text"
          placeholder="Buscar por código, estado o usuario..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2 border rounded-lg flex-1"
        />
        <select
          value={orderBy}
          onChange={(e) => setOrderBy(e.target.value as any)}
          className="px-3 py-2 border rounded-lg"
        >
          <option value="id">Por ID</option>
          <option value="estado">Por Estado</option>
          <option value="fecha">Por Fecha</option>
        </select>
        <button
          onClick={() => setOrderDir(orderDir === "asc" ? "desc" : "asc")}
          className="px-3 py-2 border rounded-lg bg-gray-100 hover:bg-gray-200"
        >
          {orderDir === "asc" ? "↑ Asc" : "↓ Desc"}
        </button>
      </div>

      {/* Tabla desktop */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-turquoise text-white">
            <tr>
              <th className="py-3 px-4 text-left">ID</th>
              <th className="py-3 px-4 text-left">Usuario</th>
              <th className="py-3 px-4 text-left">Estado</th>
              <th className="py-3 px-4 text-left">Fecha</th>
              <th className="py-3 px-4 text-left">Total</th>
              <th className="py-3 px-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="text-center py-6 text-gray-400 italic"
                >
                  No hay pedidos registrados.
                </td>
              </tr>
            ) : (
              paginated.map((p, idx) => {
                const final = isFinal(p.estado);
                return (
                  <tr
                    key={p.id}
                    className={`border-t transition ${idx % 2 === 0 ? "bg-gray-50" : "bg-white"} hover:bg-lavender/10`}
                  >
                    <td className="py-3 px-4 text-gray-500">{p.id}</td>
                    <td className="py-3 px-4 font-medium">
                      {p.usuarioNombre ?? "-"}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${ESTADO_COLORS[p.estado] ?? "bg-gray-100 text-gray-600"}`}
                      >
                        {p.estado}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      {normalizeDate(p.fechaCreacion)?.toLocaleString() ?? "-"}
                    </td>
                    <td className="py-3 px-4">${p.total}</td>
                    <td className="py-3 px-4">
                      <div className="flex justify-center flex-wrap gap-1">
                        <Link
                          to={`/admin/pedidos/${p.id}`}
                          className="flex items-center gap-1 px-2 py-1 rounded-md border border-turquoise text-turquoise hover:bg-turquoise hover:text-white transition text-sm"
                        >
                          <Icon name="eye" size={14} />
                          Ver
                        </Link>
                        <button
                          disabled={final}
                          onClick={() => {
                            setPedidoSel(p);
                            setAccion("CANCELAR");
                            setNuevoEstado("CANCELADO");
                          }}
                          className={`flex items-center gap-1 px-2 py-1 rounded-md text-sm ${final ? "bg-gray-200 text-gray-400 cursor-not-allowed" : "bg-coral text-white hover:bg-red-600"} transition`}
                        >
                          <Icon name="delete" size={14} />
                          Cancelar
                        </button>
                        {p.estado === "PENDIENTE" && !final && (
                          <button
                            onClick={() => {
                              setPedidoSel(p);
                              setAccion("ESTADO");
                              setNuevoEstado("PROCESANDO");
                            }}
                            className="flex items-center gap-1 px-2 py-1 rounded-md bg-blue-500 text-white hover:bg-blue-600 transition text-sm"
                          >
                            <Icon name="settings" size={14} />
                            Procesar
                          </button>
                        )}
                        {p.estado === "PROCESANDO" && (
                          <button
                            onClick={() => {
                              setPedidoSel(p);
                              setAccion("ESTADO");
                              setNuevoEstado("ENVIADO");
                            }}
                            className="flex items-center gap-1 px-2 py-1 rounded-md bg-turquoise text-white hover:bg-coral transition text-sm"
                          >
                            <Icon name="shipping" size={14} />
                            Enviar
                          </button>
                        )}
                        {p.estado === "ENVIADO" && (
                          <button
                            onClick={() => {
                              setPedidoSel(p);
                              setAccion("ESTADO");
                              setNuevoEstado("ENTREGADO");
                            }}
                            className="flex items-center gap-1 px-2 py-1 rounded-md bg-green-600 text-white hover:bg-green-700 transition text-sm"
                          >
                            <Icon name="orderDelivered" size={14} />
                            Entregado
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Cards móvil */}
      <div className="sm:hidden flex flex-col gap-3">
        {paginated.length === 0 ? (
          <p className="text-center text-gray-400 italic py-6">
            No hay pedidos registrados.
          </p>
        ) : (
          paginated.map((p) => {
            const final = isFinal(p.estado);
            return (
              <div
                key={p.id}
                className="border rounded-xl p-4 bg-gray-50 flex flex-col gap-2"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold">{p.usuarioNombre ?? "-"}</p>
                    <p className="text-sm text-gray-400">
                      {normalizeDate(p.fechaCreacion)?.toLocaleString() ?? "-"}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${ESTADO_COLORS[p.estado] ?? "bg-gray-100"}`}
                  >
                    {p.estado}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>ID: {p.id}</span>
                  <span className="font-semibold text-gray-700">
                    ${p.total}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 mt-1">
                  <Link
                    to={`/admin/pedidos/${p.id}`}
                    className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg border border-turquoise text-turquoise hover:bg-turquoise hover:text-white transition text-sm"
                  >
                    <Icon name="eye" size={14} />
                    Ver
                  </Link>
                  {!final && (
                    <button
                      onClick={() => {
                        setPedidoSel(p);
                        setAccion("CANCELAR");
                        setNuevoEstado("CANCELADO");
                      }}
                      className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-coral text-white hover:bg-red-600 transition text-sm"
                    >
                      <Icon name="delete" size={14} />
                      Cancelar
                    </button>
                  )}
                  {p.estado === "PENDIENTE" && (
                    <button
                      onClick={() => {
                        setPedidoSel(p);
                        setAccion("ESTADO");
                        setNuevoEstado("PROCESANDO");
                      }}
                      className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition text-sm"
                    >
                      <Icon name="settings" size={14} />
                      Procesar
                    </button>
                  )}
                  {p.estado === "PROCESANDO" && (
                    <button
                      onClick={() => {
                        setPedidoSel(p);
                        setAccion("ESTADO");
                        setNuevoEstado("ENVIADO");
                      }}
                      className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-turquoise text-white hover:bg-coral transition text-sm"
                    >
                      <Icon name="shipping" size={14} />
                      Enviar
                    </button>
                  )}
                  {p.estado === "ENVIADO" && (
                    <button
                      onClick={() => {
                        setPedidoSel(p);
                        setAccion("ESTADO");
                        setNuevoEstado("ENTREGADO");
                      }}
                      className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 transition text-sm"
                    >
                      <Icon name="orderDelivered" size={14} />
                      Entregado
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="flex justify-center items-center gap-4 mt-6">
        <button
          disabled={page === 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="flex items-center gap-1 px-3 py-2 border rounded-lg disabled:opacity-40 hover:bg-gray-100"
        >
          <Icon name="chevronLeft" size={16} />
          Anterior
        </button>
        <span className="text-gray-600">
          Página {page} de {totalPages}
        </span>
        <button
          disabled={page >= totalPages}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          className="flex items-center gap-1 px-3 py-2 border rounded-lg disabled:opacity-40 hover:bg-gray-100"
        >
          Siguiente
          <Icon name="chevronRight" size={16} />
        </button>
      </div>

      {pedidoSel && accion && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 shadow-xl w-full max-w-sm mx-4">
            <h2 className="text-lg font-bold mb-3">Confirmar acción</h2>
            <p className="text-gray-600 mb-6">
              {accion === "CANCELAR"
                ? `¿Cancelar el pedido #${pedidoSel.id}?`
                : `¿Cambiar estado del pedido #${pedidoSel.id} a ${nuevoEstado}?`}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setPedidoSel(null);
                  setAccion(null);
                }}
                className="flex-1 border rounded-lg py-2 hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarAccion}
                className={`flex-1 text-white rounded-lg py-2 transition ${accion === "CANCELAR" ? "bg-coral hover:bg-red-600" : "bg-turquoise hover:bg-coral"}`}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
