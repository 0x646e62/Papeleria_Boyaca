// src/pages/users/UsersList.tsx
import { useEffect, useMemo, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { Link } from "react-router-dom";
import { Icon } from "../../ui/icons";
import { deleteUser, getUsers } from "@/services/userService";
import { Usuario } from "@/types";

export default function UsersList() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [orderBy, setOrderBy] = useState<"nombre" | "id">("id");
  const [orderDir, setOrderDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const roleMap: Record<number, string> = { 1: "ADMIN", 2: "CLIENTE" };

  useEffect(() => {
    getUsers()
      .then(setUsuarios)
      .catch(() => toast.error("Error al cargar usuarios ❌"))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: number) => {
    toast((t) => (
      <div className="flex flex-col items-start gap-2">
        <p className="font-medium text-charcoal">¿Eliminar este usuario?</p>
        <div className="flex gap-3">
          <button
            className="bg-turquoise text-white px-3 py-1 rounded hover:opacity-90"
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await deleteUser(id);
                toast.success("Usuario eliminado 🗑️");
                setUsuarios((prev) => prev.filter((u) => u.id !== id));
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
    if (!q) return usuarios;
    return usuarios.filter(
      (u) =>
        (u.nombre ?? "").toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        String(u.id).includes(q)
    );
  }, [usuarios, search]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const fa = orderBy === "nombre" ? (a.nombre ?? "") : String(a.id);
      const fb = orderBy === "nombre" ? (b.nombre ?? "") : String(b.id);
      const cmp = fa.localeCompare(fb, undefined, { numeric: true });
      return orderDir === "asc" ? cmp : -cmp;
    });
  }, [filtered, orderBy, orderDir]);

  useEffect(() => setPage(1), [search, orderBy, orderDir]);

  const totalPages = Math.ceil(sorted.length / pageSize) || 1;
  const paginated = useMemo(
    () => sorted.slice((page - 1) * pageSize, page * pageSize),
    [sorted, page, pageSize]
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-gray-500">
        <Icon name="spinner" className="animate-spin mr-2" />
        Cargando usuarios...
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-md p-4 sm:p-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-turquoise">
          Lista de Usuarios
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
            to="/admin/usuarios/nuevo"
            className="flex items-center gap-2 bg-turquoise text-white px-4 py-2 rounded-lg hover:bg-coral transition font-medium whitespace-nowrap"
          >
            <Icon name="add" size={18} />
            <span className="hidden sm:inline">Nuevo Usuario</span>
            <span className="sm:hidden">Nuevo</span>
          </Link>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <input
          type="text"
          placeholder="Buscar por nombre, correo o ID..."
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

      {/* Tabla — desktop */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-turquoise text-white">
            <tr>
              <th className="py-3 px-4 text-left">ID</th>
              <th className="py-3 px-4 text-left">Nombre</th>
              <th className="py-3 px-4 text-left">Correo</th>
              <th className="py-3 px-4 text-left">Rol</th>
              <th className="py-3 px-4 text-left">Estado</th>
              <th className="py-3 px-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-6 text-gray-400 italic">
                  No hay usuarios registrados.
                </td>
              </tr>
            ) : (
              paginated.map((u, idx) => (
                <tr
                  key={u.id}
                  className={`border-t transition ${
                    idx % 2 === 0 ? "bg-gray-50" : "bg-white"
                  } hover:bg-lavender/10`}
                >
                  <td className="py-3 px-4 text-gray-500">{u.id}</td>
                  <td className="py-3 px-4 font-medium">{u.nombre}</td>
                  <td className="py-3 px-4 text-gray-600">{u.email}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      roleMap[Number(u.idRol)] === "ADMIN"
                        ? "bg-purple-100 text-purple-700"
                        : "bg-blue-100 text-blue-700"
                    }`}>
                      {roleMap[Number(u.idRol)] ?? "Sin rol"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {u.activo ? (
                      <span className="inline-flex items-center gap-1 text-green-600 font-semibold">
                        <Icon name="success" size={14} /> Activo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-500 font-semibold">
                        <Icon name="error" size={14} /> Inactivo
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex justify-center gap-2">
                      <Link
                        to={`/admin/usuarios/${u.id}/editar`}
                        className="flex items-center gap-1 px-3 py-1 rounded-md bg-turquoise text-white hover:bg-coral transition"
                      >
                        <Icon name="edit" size={16} /> Editar
                      </Link>
                      <button
                        onClick={() => handleDelete(u.id)}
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

      {/* Cards — móvil */}
      <div className="sm:hidden flex flex-col gap-3">
        {paginated.length === 0 ? (
          <p className="text-center text-gray-400 italic py-6">
            No hay usuarios registrados.
          </p>
        ) : (
          paginated.map((u) => (
            <div key={u.id} className="border rounded-xl p-4 bg-gray-50 flex flex-col gap-2">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-charcoal">{u.nombre}</p>
                  <p className="text-sm text-gray-500">{u.email}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  roleMap[Number(u.idRol)] === "ADMIN"
                    ? "bg-purple-100 text-purple-700"
                    : "bg-blue-100 text-blue-700"
                }`}>
                  {roleMap[Number(u.idRol)] ?? "Sin rol"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">ID: {u.id}</span>
                {u.activo ? (
                  <span className="text-sm text-green-600 font-semibold">● Activo</span>
                ) : (
                  <span className="text-sm text-red-500 font-semibold">● Inactivo</span>
                )}
              </div>
              <div className="flex gap-2 mt-1">
                <Link
                  to={`/admin/usuarios/${u.id}/editar`}
                  className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-turquoise text-white hover:bg-coral transition"
                >
                  <Icon name="edit" size={16} /> Editar
                </Link>
                <button
                  onClick={() => handleDelete(u.id)}
                  className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-coral text-white hover:bg-red-600 transition"
                >
                  <Icon name="delete" size={16} /> Eliminar
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Paginación */}
      <div className="flex justify-center items-center gap-4 mt-6">
        <button
          disabled={page === 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="flex items-center gap-1 px-3 py-2 border rounded-lg disabled:opacity-40 hover:bg-gray-100"
        >
          <Icon name="chevronLeft" size={16} /> Anterior
        </button>
        <span className="text-gray-600">Página {page} de {totalPages}</span>
        <button
          disabled={page >= totalPages}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          className="flex items-center gap-1 px-3 py-2 border rounded-lg disabled:opacity-40 hover:bg-gray-100"
        >
          Siguiente <Icon name="chevronRight" size={16} />
        </button>
      </div>
    </div>
  );
}