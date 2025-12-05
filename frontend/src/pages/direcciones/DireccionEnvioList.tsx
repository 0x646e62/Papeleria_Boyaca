// src/pages/direcciones/DireccionEnvioList.tsx
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { Icon } from "@/ui/icons";
import {
  getDirecciones,
  deleteDireccion,
  toggleDireccionActiva,
} from "@/services/direccionEnvioService";
import { DireccionEnvio } from "@/types";

export default function DireccionEnvioList() {
  const [direcciones, setDirecciones] = useState<DireccionEnvio[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros / búsqueda / paginación
  const [search, setSearch] = useState("");
  const [soloActivas, setSoloActivas] = useState<
    "todas" | "activas" | "inactivas"
  >("todas");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    getDirecciones()
      .then(setDirecciones)
      .catch(() => toast.error("Error al cargar direcciones ❌"))
      .finally(() => setLoading(false));
  }, []);

  // Filtro y búsqueda
  const filtradas = useMemo(() => {
    const q = search.toLowerCase().trim();
    let arr = [...direcciones];
    if (soloActivas === "activas") arr = arr.filter((d) => d.activo);
    if (soloActivas === "inactivas") arr = arr.filter((d) => !d.activo);
    if (!q) return arr;

    return arr.filter((d) =>
      [
        d.direccion ?? "",
        d.ciudad ?? "",
        d.pais ?? "",
        d.codigoPostal ?? "",
        String(d.usuarioId ?? ""),
        String(d.id ?? ""),
      ]
        .map((f) => f.toLowerCase())
        .some((f) => f.includes(q))
    );
  }, [direcciones, search, soloActivas]);

  // Reset de página cuando cambian filtros
  useEffect(() => {
    setPage(1);
  }, [search, soloActivas, pageSize]);

  // Paginación
  const totalPages = Math.max(1, Math.ceil(filtradas.length / pageSize));
  const paginadas = useMemo(
    () => filtradas.slice((page - 1) * pageSize, page * pageSize),
    [filtradas, page, pageSize]
  );

  // Acciones rápidas
  const handleDelete = (id: number) => {
    toast((t) => (
      <div className="flex flex-col gap-2">
        <span>¿Eliminar esta dirección?</span>
        <div className="flex gap-2">
          <button
            onClick={async () => {
              try {
                await deleteDireccion(id);
                setDirecciones((prev) => prev.filter((d) => d.id !== id));
                toast.dismiss(t.id);
                toast.success("Dirección eliminada 🗑️");
              } catch {
                toast.error("Error al eliminar ❌");
              }
            }}
            className="px-3 py-1 bg-red-500 text-white rounded"
          >
            Sí
          </button>
          <button
            onClick={() => toast.dismiss(t.id)}
            className="px-3 py-1 bg-gray-300 rounded"
          >
            No
          </button>
        </div>
      </div>
    ));
  };

  const handleToggleActivo = async (d: DireccionEnvio) => {
    try {
      const actualizado = await toggleDireccionActiva(d.id, !d.activo);
      setDirecciones((prev) =>
        prev.map((x) => (x.id === actualizado.id ? actualizado : x))
      );
      toast.success(
        `Dirección ${actualizado.activo ? "activada" : "inactivada"} ✅`
      );
    } catch {
      toast.error("Error al actualizar estado ❌");
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-64 text-gray-500">
        <Icon name="spinner" className="animate-spin mr-2" /> Cargando
        direcciones...
      </div>
    );

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-turquoise">
          Direcciones de Envío
        </h1>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Filas:</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="px-3 py-2 border rounded-lg"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>
          </label>
          <Link
            to="/admin/direccionesenvio/nuevo"
            className="flex items-center gap-2 bg-[var(--color-turquoise)] text-white px-4 py-2 rounded-lg hover:bg-[var(--color-coral)] transition"
          >
            <Icon name="add" size={18} /> Nueva Dirección
          </Link>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-4 mb-6">
        <input
          type="text"
          placeholder="Buscar por dirección, ciudad, país, usuario o ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2 border rounded-lg flex-1"
        />
        <select
          value={soloActivas}
          onChange={(e) =>
            setSoloActivas(e.target.value as "todas" | "activas" | "inactivas")
          }
          className="px-3 py-2 border rounded-lg"
        >
          <option value="todas">Todas</option>
          <option value="activas">Activas</option>
          <option value="inactivas">Inactivas</option>
        </select>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-[var(--color-turquoise)] text-white">
            <tr>
              <th className="py-3 px-4 text-left">ID</th>
              <th className="py-3 px-4 text-left">Dirección</th>
              <th className="py-3 px-4 text-left">Ciudad</th>
              <th className="py-3 px-4 text-left">País</th>
              <th className="py-3 px-4 text-left">Código Postal</th>
              <th className="py-3 px-4 text-left">Usuario</th>
              <th className="py-3 px-4 text-left">Estado</th>
              <th className="py-3 px-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginadas.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="text-center py-4 text-gray-500 italic"
                >
                  No hay direcciones registradas.
                </td>
              </tr>
            ) : (
              paginadas.map((d, idx) => (
                <tr
                  key={d.id}
                  className={`border-t transition ${
                    idx % 2 === 0 ? "bg-[var(--color-lightgray)]" : "bg-white"
                  } hover:bg-[var(--color-lavender)]/20`}
                >
                  <td className="py-3 px-4">{d.id}</td>
                  <td className="py-3 px-4">{d.direccion}</td>
                  <td className="py-3 px-4">{d.ciudad ?? ""}</td>
                  <td className="py-3 px-4">{d.pais ?? ""}</td>
                  <td className="py-3 px-4">{d.codigoPostal ?? ""}</td>
                  <td className="py-3 px-4">{d.usuarioId}</td>
                  <td className="py-3 px-4">
                    {d.activo ? (
                      <span className="inline-flex items-center gap-1 text-green-600 font-medium">
                        <Icon name="success" size={14} /> Activo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-500 font-medium">
                        <Icon name="error" size={14} /> Inactivo
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex justify-center gap-3">
                      <Link
                        to={`/admin/direccionesenvio/${d.id}/editar`}
                        className="flex items-center gap-1 px-3 py-1 rounded-md bg-[var(--color-turquoise)] text-white hover:bg-[var(--color-coral)] transition"
                      >
                        <Icon name="edit" size={16} /> Editar
                      </Link>
                      <button
                        onClick={() => handleDelete(d.id)}
                        className="flex items-center gap-1 px-3 py-1 rounded-md bg-[var(--color-coral)] text-white hover:bg-red-600 transition"
                      >
                        <Icon name="delete" size={16} /> Eliminar
                      </button>

                      <button
                        onClick={() => handleToggleActivo(d)}
                        className="flex items-center gap-1 px-3 py-1 rounded-md bg-gray-300 hover:bg-gray-400 transition"
                      >
                        {d.activo ? (
                          <>
                            <Icon name="error" size={16} /> Desactivar
                          </>
                        ) : (
                          <>
                            <Icon name="success" size={16} /> Activar
                          </>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      <div className="flex justify-center items-center gap-4 mt-6">
        <button
          disabled={page === 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="px-3 py-2 border rounded disabled:opacity-50"
        >
          <Icon name="chevronLeft" /> Anterior
        </button>

        <span>
          Página {page} de {totalPages}
        </span>

        <button
          disabled={page >= totalPages}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          className="px-3 py-2 border rounded disabled:opacity-50"
        >
          Siguiente <Icon name="chevronRight" />
        </button>
      </div>
    </div>
  );
}
