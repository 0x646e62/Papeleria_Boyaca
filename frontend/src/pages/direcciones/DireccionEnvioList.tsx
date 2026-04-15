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
  const [search, setSearch] = useState("");
  const [filtroActivo, setFiltroActivo] = useState<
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

  const handleDelete = (id: number) => {
    toast((t) => (
      <div className="flex flex-col items-start gap-2">
        <p className="font-medium">¿Eliminar esta dirección?</p>
        <div className="flex gap-3">
          <button
            className="bg-turquoise text-white px-3 py-1 rounded hover:opacity-90"
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await deleteDireccion(id);
                setDirecciones((p) => p.filter((d) => d.id !== id));
                toast.success("Dirección eliminada 🗑️");
              } catch {
                toast.error("Error al eliminar ❌");
              }
            }}
          >
            Sí
          </button>
          <button
            onClick={() => toast.dismiss(t.id)}
            className="bg-gray-300 px-3 py-1 rounded hover:bg-gray-400"
          >
            Cancelar
          </button>
        </div>
      </div>
    ));
  };

  const handleToggle = async (d: DireccionEnvio) => {
    try {
      const updated = await toggleDireccionActiva(d.id, !d.activo);
      setDirecciones((p) => p.map((x) => (x.id === updated.id ? updated : x)));
      toast.success(
        `Dirección ${updated.activo ? "activada" : "desactivada"} ✅`,
      );
    } catch {
      toast.error("Error al actualizar ❌");
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    let arr = [...direcciones];
    if (filtroActivo === "activas") arr = arr.filter((d) => d.activo);
    if (filtroActivo === "inactivas") arr = arr.filter((d) => !d.activo);
    if (!q) return arr;
    return arr.filter((d) =>
      [
        d.direccion ?? "",
        d.ciudad ?? "",
        d.pais ?? "",
        d.codigoPostal ?? "",
        String(d.usuarioId ?? ""),
        String(d.id),
      ].some((f) => f.toLowerCase().includes(q)),
    );
  }, [direcciones, search, filtroActivo]);

  useEffect(() => setPage(1), [search, filtroActivo]);
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginated = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize],
  );

  if (loading)
    return (
      <div className="flex justify-center items-center h-64 text-gray-500">
        <Icon name="spinner" className="animate-spin mr-2" />
        Cargando direcciones...
      </div>
    );

  return (
    <div className="bg-white rounded-2xl shadow-md p-4 sm:p-6">
      <Toaster position="top-right" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-turquoise">
          Direcciones de Envío
        </h1>
        <div className="flex items-center gap-3">
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="px-3 py-2 border rounded-lg"
          >
            <option value={5}>5 filas</option>
            <option value={10}>10 filas</option>
            <option value={20}>20 filas</option>
          </select>
          <Link
            to="/admin/direccionesenvio/nuevo"
            className="flex items-center gap-2 bg-turquoise text-white px-4 py-2 rounded-lg hover:bg-coral transition font-medium whitespace-nowrap"
          >
            <Icon name="add" size={18} />
            <span className="hidden sm:inline">Nueva Dirección</span>
            <span className="sm:hidden">Nueva</span>
          </Link>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <input
          type="text"
          placeholder="Buscar por dirección, ciudad, país o ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2 border rounded-lg flex-1"
        />
        <select
          value={filtroActivo}
          onChange={(e) => setFiltroActivo(e.target.value as any)}
          className="px-3 py-2 border rounded-lg"
        >
          <option value="todas">Todas</option>
          <option value="activas">Activas</option>
          <option value="inactivas">Inactivas</option>
        </select>
      </div>

      {/* Tabla desktop */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-turquoise text-white">
            <tr>
              <th className="py-3 px-4 text-left">ID</th>
              <th className="py-3 px-4 text-left">Dirección</th>
              <th className="py-3 px-4 text-left">Ciudad</th>
              <th className="py-3 px-4 text-left">País</th>
              <th className="py-3 px-4 text-left">C. Postal</th>
              <th className="py-3 px-4 text-left">Usuario</th>
              <th className="py-3 px-4 text-left">Estado</th>
              <th className="py-3 px-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="text-center py-6 text-gray-400 italic"
                >
                  No hay direcciones registradas.
                </td>
              </tr>
            ) : (
              paginated.map((d, idx) => (
                <tr
                  key={d.id}
                  className={`border-t transition ${idx % 2 === 0 ? "bg-gray-50" : "bg-white"} hover:bg-lavender/10`}
                >
                  <td className="py-3 px-4 text-gray-500">{d.id}</td>
                  <td className="py-3 px-4 font-medium">{d.direccion}</td>
                  <td className="py-3 px-4 text-gray-600">{d.ciudad ?? "-"}</td>
                  <td className="py-3 px-4 text-gray-600">{d.pais ?? "-"}</td>
                  <td className="py-3 px-4 text-gray-600">
                    {d.codigoPostal ?? "-"}
                  </td>
                  <td className="py-3 px-4 text-gray-600">{d.usuarioId}</td>
                  <td className="py-3 px-4">
                    {d.activo ? (
                      <span className="inline-flex items-center gap-1 text-green-600 font-semibold">
                        <Icon name="success" size={14} />
                        Activo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-500 font-semibold">
                        <Icon name="error" size={14} />
                        Inactivo
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex justify-center gap-2 flex-wrap">
                      <Link
                        to={`/admin/direccionesenvio/${d.id}/editar`}
                        className="flex items-center gap-1 px-2 py-1 rounded-md bg-turquoise text-white hover:bg-coral transition text-sm"
                      >
                        <Icon name="edit" size={14} />
                        Editar
                      </Link>
                      <button
                        onClick={() => handleToggle(d)}
                        className="flex items-center gap-1 px-2 py-1 rounded-md bg-gray-200 hover:bg-gray-300 transition text-sm"
                      >
                        {d.activo ? (
                          <>
                            <Icon name="eyeOff" size={14} />
                            Desactivar
                          </>
                        ) : (
                          <>
                            <Icon name="eye" size={14} />
                            Activar
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleDelete(d.id)}
                        className="flex items-center gap-1 px-2 py-1 rounded-md bg-coral text-white hover:bg-red-600 transition text-sm"
                      >
                        <Icon name="delete" size={14} />
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Cards móvil */}
      <div className="sm:hidden flex flex-col gap-3">
        {paginated.length === 0 ? (
          <p className="text-center text-gray-400 italic py-6">
            No hay direcciones registradas.
          </p>
        ) : (
          paginated.map((d) => (
            <div
              key={d.id}
              className="border rounded-xl p-4 bg-gray-50 flex flex-col gap-2"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold">{d.direccion}</p>
                  <p className="text-sm text-gray-500">
                    {d.ciudad ?? ""}
                    {d.ciudad && d.pais ? ", " : ""}
                    {d.pais ?? ""}
                  </p>
                </div>
                {d.activo ? (
                  <span className="text-sm text-green-600 font-semibold">
                    ● Activo
                  </span>
                ) : (
                  <span className="text-sm text-red-500 font-semibold">
                    ● Inactivo
                  </span>
                )}
              </div>
              <div className="flex justify-between text-sm text-gray-400">
                <span>ID: {d.id}</span>
                <span>Usuario: {d.usuarioId}</span>
              </div>
              <div className="flex gap-2 mt-1">
                <Link
                  to={`/admin/direccionesenvio/${d.id}/editar`}
                  className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-turquoise text-white hover:bg-coral transition text-sm"
                >
                  <Icon name="edit" size={14} />
                  Editar
                </Link>
                <button
                  onClick={() => handleToggle(d)}
                  className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 transition text-sm"
                >
                  {d.activo ? (
                    <>
                      <Icon name="eyeOff" size={14} />
                      Desactivar
                    </>
                  ) : (
                    <>
                      <Icon name="eye" size={14} />
                      Activar
                    </>
                  )}
                </button>
                <button
                  onClick={() => handleDelete(d.id)}
                  className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-coral text-white hover:bg-red-600 transition text-sm"
                >
                  <Icon name="delete" size={14} />
                  Eliminar
                </button>
              </div>
            </div>
          ))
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
    </div>
  );
}
