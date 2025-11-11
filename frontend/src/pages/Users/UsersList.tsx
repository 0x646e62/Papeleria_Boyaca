// src/pages/Users/UsersList.tsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "../../ui/icons";
import { getUsers, deleteUser } from "./userService";

export default function UsersList() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchUsers() {
    try {
      setLoading(true);
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      console.error("❌ Error al obtener usuarios:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("¿Seguro que deseas eliminar este usuario?")) return;
    try {
      await deleteUser(id);
      fetchUsers();
    } catch (err) {
      console.error("❌ Error al eliminar usuario:", err);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="min-h-[85vh] flex justify-center items-center bg-[var(--color-lightgray)]">
      <section className="bg-white rounded-2xl shadow-md w-full max-w-5xl p-8">
        <header className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-display text-[var(--color-turquoise)] font-semibold">
            Gestión de Usuarios
          </h1>
          <Link
            to="/admin/usuarios/nuevo"
            className="bg-[var(--color-turquoise)] text-white px-4 py-2 rounded-xl hover:opacity-90 transition flex items-center gap-1"
          >
            <Icon name="add" /> Nuevo Usuario
          </Link>
        </header>

        {loading ? (
          <p className="text-center text-gray-500">Cargando usuarios...</p>
        ) : users.length === 0 ? (
          <p className="text-center text-gray-500">No hay usuarios registrados.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm border-collapse">
              <thead className="bg-[var(--color-lightgray)] text-[var(--color-charcoal)] uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 text-left">Nombre</th>
                  <th className="px-4 py-3 text-left">Correo</th>
                  <th className="px-4 py-3 text-left">Rol</th>
                  <th className="px-4 py-3 text-left">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b hover:bg-[var(--color-lightgray)]/50">
                    <td className="px-4 py-3 font-medium">{u.nombre}</td>
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3">{u.idRol}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          u.activo
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        {u.activo ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right flex justify-end gap-3">
                      <Link
                        to={`/admin/usuarios/${u.id}/editar`}
                        className="text-[var(--color-turquoise)] hover:underline flex items-center gap-1"
                      >
                        <Icon name="edit" /> Editar
                      </Link>
                      <button
                        onClick={() => handleDelete(u.id)}
                        className="text-[var(--color-coral)] hover:underline flex items-center gap-1"
                      >
                        <Icon name="delete" /> Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}