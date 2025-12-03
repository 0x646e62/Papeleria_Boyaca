// src/pages/role/RolesList.tsx
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { Icon } from "../../ui/icons";
import { getRoles, deleteRole } from "@/services/roleService";

interface Role {
  id: number;
  nombre: string;
  descripcion?: string;
  activo: boolean;
}

export default function RolesList() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);

  // UI controls
  const [search, setSearch] = useState("");
  const [orderBy, setOrderBy] = useState<"nombre" | "id">("id"); // "id" se usa como código
  const [orderDir, setOrderDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    getRoles()
      .then(setRoles)
      .catch(() => toast.error("Error al cargar roles ❌"))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = (id: number) => {
    toast((t) => (
      <div className="flex flex-col items-start">
        <p className="font-medium text-charcoal mb-2">¿Eliminar este rol?</p>
        <div className="flex gap-3">
          <button
            className="bg-turquoise text-white px-3 py-1 rounded hover:opacity-90"
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await deleteRole(id);
                setRoles((prev) => prev.filter((r) => r.id !== id));
                toast.success("Rol eliminado 🗑️");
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

  // Filter
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return roles;
    return roles.filter(
      (r) =>
        r.nombre.toLowerCase().includes(q) ||
        String(r.id).toLowerCase().includes(q)
    );
  }, [roles, search]);

  // Sort
  const sorted = useMemo(() => {
    const arr = [...filtered];
    arr.sort((a, b) => {
      const fieldA = orderBy === "nombre" ? a.nombre : String(a.id);
      const fieldB = orderBy === "nombre" ? b.nombre : String(b.id);
      const cmp = fieldA.localeCompare(fieldB, undefined, { numeric: true });
      return orderDir === "asc" ? cmp : -cmp;
    });
    return arr;
  }, [filtered, orderBy, orderDir]);

  // Reset page when search/sort changes
  useEffect(() => {
    setPage(1);
  }, [search, orderBy, orderDir]);

  // Pagination
  const totalPages = Math.ceil(sorted.length / pageSize) || 1;
  const paginated = useMemo(
    () => sorted.slice((page - 1) * pageSize, page * pageSize),
    [sorted, page, pageSize]
  );

  if (loading)
    return (
      <div className="flex justify-center items-center h-64 text-gray-500">
        <Icon name="spinner" className="animate-spin mr-2" /> Cargando roles...
      </div>
    );

  return (
    <div className="bg-whitepure rounded-2xl shadow-card p-6 font-inter">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-turquoise">Lista de roles</h1>
        {/* Page size selector */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Filas por página:</span>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="px-3 py-2 border rounded-lg"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>
        <Link
          to="/admin/roles/nuevo"
          className="flex items-center gap-2 bg-turquoise text-white px-4 py-2 rounded-lg hover:bg-coral transition"
        >
          <Icon name="add" size={18} /> Nuevo rol
        </Link>
      </div>

      {/* Filters and sort */}
      <div className="flex flex-wrap gap-4 mb-6">
        <input
          type="text"
          placeholder="Buscar por nombre o código (ID)…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2 border rounded-lg flex-1"
        />

        <select
          value={orderBy}
          onChange={(e) => setOrderBy(e.target.value as "nombre" | "id")}
          className="px-3 py-2 border rounded-lg"
        >
          <option value="nombre">Ordenar por nombre</option>
          <option value="id">Ordenar por código (ID)</option>
        </select>

        <button
          onClick={() => setOrderDir(orderDir === "asc" ? "desc" : "asc")}
          className="px-3 py-2 border rounded-lg bg-lightgray hover:bg-gray-300"
        >
          {orderDir === "asc" ? "Ascendente ↑" : "Descendente ↓"}
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-turquoise text-white">
            <tr>
              <th className="py-3 px-4 text-left">Código (ID)</th>
              <th className="py-3 px-4 text-left">Nombre</th>
              <th className="py-3 px-4 text-left">Descripción</th>
              <th className="py-3 px-4 text-left">Activo</th>
              <th className="py-3 px-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="text-center py-4 text-gray-500 italic"
                >
                  No hay roles registrados.
                </td>
              </tr>
            ) : (
              paginated.map((r, idx) => (
                <tr
                  key={r.id}
                  className={`border-t transition ${
                    idx % 2 === 0 ? "bg-lightgray" : "bg-whitepure"
                  } hover:bg-lavender/20`}
                >
                  <td className="py-3 px-4">{r.id}</td>
                  <td className="py-3 px-4 font-medium">{r.nombre}</td>
                  <td className="py-3 px-4">{r.descripcion ?? "-"}</td>
                  <td className="py-3 px-4">
                    {r.activo ? (
                      <span className="text-green-600 font-semibold">
                        Activo
                      </span>
                    ) : (
                      <span className="text-red-600 font-semibold">
                        Inactivo
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex justify-center gap-3">
                      <Link
                        to={`/admin/roles/${r.id}/editar`}
                        className="flex items-center gap-1 px-3 py-1 rounded-md bg-turquoise text-white hover:bg-coral transition"
                      >
                        <Icon name="edit" size={16} /> Editar
                      </Link>
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="flex items-center gap-1 px-3 py-1 rounded-md bg-coral text-white hover:bg-red-600 transition"
                      >
                        <Icon name="delete" size={16} /> Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-center items-center gap-4 mt-6">
        <button
          disabled={page === 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="px-3 py-2 border rounded disabled:opacity-50"
        >
          <Icon name="chevronLeft" /> Anterior
        </button>

        <span className="text-charcoal">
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
