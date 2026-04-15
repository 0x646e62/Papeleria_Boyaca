import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { Icon } from "../../ui/icons";
import { getCategories, deleteCategory } from "@/services/categoryService";
import { Categoria } from "@/types";

export default function CategoriesList() {
  const [categories, setCategories] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [orderBy, setOrderBy] = useState<"nombre" | "id">("id");
  const [orderDir, setOrderDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => toast.error("Error al cargar categorías ❌"))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = (id: number) => {
    toast((t) => (
      <div className="flex flex-col items-start gap-2">
        <p className="font-medium">¿Eliminar esta categoría?</p>
        <div className="flex gap-3">
          <button
            className="bg-turquoise text-white px-3 py-1 rounded hover:opacity-90"
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await deleteCategory(id);
                setCategories((p) => p.filter((c) => c.id !== id));
                toast.success("Categoría eliminada 🗑️");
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

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.nombre.toLowerCase().includes(q) ||
        String(c.id).includes(q) ||
        (c.activo ? "activo" : "inactivo").includes(q),
    );
  }, [categories, search]);

  const sorted = useMemo(
    () =>
      [...filtered].sort((a, b) => {
        const fa = orderBy === "nombre" ? a.nombre : String(a.id);
        const fb = orderBy === "nombre" ? b.nombre : String(b.id);
        return orderDir === "asc"
          ? fa.localeCompare(fb, undefined, { numeric: true })
          : fb.localeCompare(fa, undefined, { numeric: true });
      }),
    [filtered, orderBy, orderDir],
  );

  useEffect(() => setPage(1), [search, orderBy, orderDir]);
  const totalPages = Math.ceil(sorted.length / pageSize) || 1;
  const paginated = useMemo(
    () => sorted.slice((page - 1) * pageSize, page * pageSize),
    [sorted, page, pageSize],
  );

  if (loading)
    return (
      <div className="flex justify-center items-center h-64 text-gray-500">
        <Icon name="spinner" className="animate-spin mr-2" />
        Cargando categorías...
      </div>
    );

  return (
    <div className="bg-white rounded-2xl shadow-md p-4 sm:p-6">
      <Toaster position="top-right" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-turquoise">
          Lista de Categorías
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
            to="/admin/categorias/nuevo"
            className="flex items-center gap-2 bg-turquoise text-white px-4 py-2 rounded-lg hover:bg-coral transition font-medium whitespace-nowrap"
          >
            <Icon name="add" size={18} />
            <span className="hidden sm:inline">Nueva Categoría</span>
            <span className="sm:hidden">Nueva</span>
          </Link>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <input
          type="text"
          placeholder="Buscar por nombre, estado o ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2 border rounded-lg flex-1"
        />
        <select
          value={orderBy}
          onChange={(e) => setOrderBy(e.target.value as "nombre" | "id")}
          className="px-3 py-2 border rounded-lg"
        >
          <option value="nombre">Por Nombre</option>
          <option value="id">Por ID</option>
        </select>
        <button
          onClick={() => setOrderDir(orderDir === "asc" ? "desc" : "asc")}
          className="px-3 py-2 border rounded-lg bg-gray-100 hover:bg-gray-200"
        >
          {orderDir === "asc" ? "↑ Asc" : "↓ Desc"}
        </button>
      </div>

      <div className="hidden sm:block overflow-x-auto">
        <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-turquoise text-white">
            <tr>
              <th className="py-3 px-4 text-left">ID</th>
              <th className="py-3 px-4 text-left">Nombre</th>
              <th className="py-3 px-4 text-left">Descripción</th>
              <th className="py-3 px-4 text-left">Estado</th>
              <th className="py-3 px-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="text-center py-6 text-gray-400 italic"
                >
                  No hay categorías registradas.
                </td>
              </tr>
            ) : (
              paginated.map((c, idx) => (
                <tr
                  key={c.id}
                  className={`border-t transition ${idx % 2 === 0 ? "bg-gray-50" : "bg-white"} hover:bg-lavender/10`}
                >
                  <td className="py-3 px-4 text-gray-500">{c.id}</td>
                  <td className="py-3 px-4 font-medium">{c.nombre}</td>
                  <td className="py-3 px-4 text-gray-600">
                    {c.descripcion ?? "-"}
                  </td>
                  <td className="py-3 px-4">
                    {c.activo ? (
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
                    <div className="flex justify-center gap-2">
                      <Link
                        to={`/admin/categorias/${c.id}/editar`}
                        className="flex items-center gap-1 px-3 py-1 rounded-md bg-turquoise text-white hover:bg-coral transition"
                      >
                        <Icon name="edit" size={16} />
                        Editar
                      </Link>
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="flex items-center gap-1 px-3 py-1 rounded-md bg-coral text-white hover:bg-red-600 transition"
                      >
                        <Icon name="delete" size={16} />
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

      <div className="sm:hidden flex flex-col gap-3">
        {paginated.length === 0 ? (
          <p className="text-center text-gray-400 italic py-6">
            No hay categorías registradas.
          </p>
        ) : (
          paginated.map((c) => (
            <div
              key={c.id}
              className="border rounded-xl p-4 bg-gray-50 flex flex-col gap-2"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold">{c.nombre}</p>
                  <p className="text-sm text-gray-500">
                    {c.descripcion ?? "-"}
                  </p>
                </div>
                {c.activo ? (
                  <span className="text-sm text-green-600 font-semibold">
                    ● Activo
                  </span>
                ) : (
                  <span className="text-sm text-red-500 font-semibold">
                    ● Inactivo
                  </span>
                )}
              </div>
              <span className="text-sm text-gray-400">ID: {c.id}</span>
              <div className="flex gap-2 mt-1">
                <Link
                  to={`/admin/categorias/${c.id}/editar`}
                  className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-turquoise text-white hover:bg-coral transition"
                >
                  <Icon name="edit" size={16} />
                  Editar
                </Link>
                <button
                  onClick={() => handleDelete(c.id)}
                  className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-coral text-white hover:bg-red-600 transition"
                >
                  <Icon name="delete" size={16} />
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
