// src/pages/users/UsersList.tsx
import { useEffect, useMemo, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { Link } from "react-router-dom";
import { Icon } from "../../ui/icons";
import { deleteUser, getUsers } from "@/services/userService";

interface Usuario {
  id: number;
  nombre: string;
  email: string;
  activo: boolean;
  idRol?: number;
}

export default function UsersList() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);

  // Controles de UI
  const [search, setSearch] = useState("");
  const [orderBy, setOrderBy] = useState<"nombre" | "id">("id");
  const [orderDir, setOrderDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const roleMap: Record<number, string> = { 1: "ADMIN", 2: "CLIENTE" };

  useEffect(() => {
    const fetchUsuarios = async () => {
      try {
        const data = await getUsers();
        setUsuarios(data);
      } catch (err) {
        toast.error("Error al cargar usuarios ❌");
      } finally {
        setLoading(false);
      }
    };
    fetchUsuarios();
  }, []);

  const resolveRolNombre = (u: Usuario) =>
    u.idRol && roleMap[u.idRol] ? roleMap[u.idRol] : "Sin rol";

  const handleDelete = async (id: number) => {
    toast((t) => (
      <div className="flex flex-col items-start">
        <p className="font-medium text-[var(--color-charcoal)] mb-2">
          ¿Eliminar este usuario?
        </p>
        <div className="flex gap-3">
          <button
            className="bg-[var(--color-turquoise)] text-white px-3 py-1 rounded hover:opacity-90"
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

  // Filtrar por búsqueda
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return usuarios;
    return usuarios.filter(
      (u) =>
        u.nombre.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        String(u.id).includes(q)
    );
  }, [usuarios, search]);

  // Ordenar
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

  // Resetear página si cambian búsqueda u orden
  useEffect(() => {
    setPage(1);
  }, [search, orderBy, orderDir]);

  // Paginación
  const totalPages = Math.ceil(sorted.length / pageSize) || 1;
  const paginated = useMemo(
    () => sorted.slice((page - 1) * pageSize, page * pageSize),
    [sorted, page, pageSize]
  );

  if (loading)
    return (
      <div className="flex justify-center items-center h-64 text-gray-500">
        <Icon name="spinner" className="animate-spin mr-2" /> Cargando usuarios...
      </div>
    );

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[var(--color-turquoise)]">
          Lista de Usuarios
        </h1>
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
          to="/admin/usuarios/nuevo"
          className="flex items-center gap-2 bg-[var(--color-turquoise)] text-white px-4 py-2 rounded-lg hover:bg-[var(--color-coral)] transition"
        >
          <Icon name="add" size={18} /> Nuevo Usuario
        </Link>
      </div>

      {/* Filtros y orden */}
      <div className="flex flex-wrap gap-4 mb-6">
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
          <option value="nombre">Ordenar por Nombre</option>
          <option value="id">Ordenar por ID</option>
        </select>

        <button
          onClick={() => setOrderDir(orderDir === "asc" ? "desc" : "asc")}
          className="px-3 py-2 border rounded-lg bg-[var(--color-lightgray)] hover:bg-gray-300"
        >
          {orderDir === "asc" ? "Ascendente ↑" : "Descendente ↓"}
        </button>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-[var(--color-turquoise)] text-white">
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
                <td colSpan={6} className="text-center py-4 text-gray-500 italic">
                  No hay usuarios registrados.
                </td>
              </tr>
            ) : (
              paginated.map((u, idx) => (
                <tr
                  key={u.id}
                  className={`border-t transition ${
                    idx % 2 === 0 ? "bg-[var(--color-lightgray)]" : "bg-white"
                  } hover:bg-[var(--color-lavender)]/20`}
                >
                  <td className="py-3 px-4">{u.id}</td>
                  <td className="py-3 px-4 font-medium">{u.nombre}</td>
                  <td className="py-3 px-4">{u.email}</td>
                  <td className="py-3 px-4">{resolveRolNombre(u)}</td>
                  <td className="py-3 px-4">
                    {u.activo ? (
                      <span className="inline-flex items-center gap-1 text-green-600 font-medium">
                        <Icon name="success" size={14} /> Activo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-500 font-medium">
                        <Icon name="error" size={14} /> Inactivo
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex justify-center gap-3">
                      <Link
                        to={`/admin/usuarios/${u.id}/editar`}
                        className="flex items-center gap-1 px-3 py-1 rounded-md bg-[var(--color-turquoise)] text-white hover:bg-[var(--color-coral)] transition"
                      >
                        <Icon name="edit" size={16} /> Editar
                      </Link>
                      <button
                        onClick={() => handleDelete(u.id)}
                        className="flex items-center gap-1 px-3 py-1 rounded-md bg-[var(--color-coral)] text-white hover:bg-red-600 transition"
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
