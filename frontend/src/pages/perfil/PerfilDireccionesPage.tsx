import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { DireccionEnvio } from "@/types";
import {
  getDireccionesByUsuario,
  toggleDireccionActiva,
} from "@/services/direccionEnvioService";
import { Icon } from "@/ui/icons";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

export default function PerfilDireccionesPage() {
  const { user } = useAuth();
  const [direcciones, setDirecciones] = useState<DireccionEnvio[]>([]);
  const [loading, setLoading] = useState(true);

  const cargarDirecciones = async (usuarioId: number) => {
    try {
      const data = await getDireccionesByUsuario(usuarioId);
      setDirecciones(data);
    } catch {
      toast.error("Error al cargar tus direcciones ❌");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    cargarDirecciones(user.id);
  }, [user]);

  const handleToggle = async (id: number, activo: boolean) => {
    try {
      await toggleDireccionActiva(id, activo);
      if (user) await cargarDirecciones(user.id);
      toast.success(activo ? "Dirección reactivada 🟢" : "Dirección desactivada 🔴");
    } catch {
      toast.error("Error al cambiar estado ❌");
    }
  };

  if (loading) return <p className="p-6">Cargando direcciones...</p>;

  if (!user) {
    return (
      <div className="p-6">
        <p className="text-gray-500">Debes iniciar sesión para ver tus direcciones.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-xl font-bold text-turquoise mb-4">Mis Direcciones de Envío</h2>

      {direcciones.length === 0 ? (
        <p className="text-gray-500">No tienes direcciones registradas.</p>
      ) : (
        <ul className="space-y-4">
          {direcciones.map((d) => (
            <li key={d.id} className="flex justify-between items-center border-b pb-2">
              <div>
                <p className="font-medium">{d.direccion}</p>
                <p className="text-sm text-gray-600">
                  {d.ciudad}, {d.pais} - {d.codigoPostal}
                </p>
                <span
                  className={`text-xs font-semibold ${
                    d.activo ? "text-green-600" : "text-red-500"
                  }`}
                >
                  {d.activo ? "🟢 Activa" : "🔴 Inactiva"}
                </span>
              </div>
              <div className="flex gap-2">
                <Link
                  to={`/perfil/direcciones/${d.id}/editar`}
                  className="px-3 py-1 bg-turquoise text-white rounded-md flex items-center gap-1"
                >
                  <Icon name="edit" size={14} /> Editar
                </Link>
                {d.activo ? (
                  <button
                    onClick={() => handleToggle(d.id, false)}
                    className="px-3 py-1 bg-coral text-white rounded-md flex items-center gap-1"
                  >
                    <Icon name="error" size={14} /> Desactivar
                  </button>
                ) : (
                  <button
                    onClick={() => handleToggle(d.id, true)}
                    className="px-3 py-1 bg-green-600 text-white rounded-md flex items-center gap-1"
                  >
                    <Icon name="refresh" size={14} /> Reactivar
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <Link
        to="/perfil/direcciones/nueva"
        className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-turquoise text-white rounded-md"
      >
        <Icon name="add" size={16} /> Nueva Dirección
      </Link>
    </div>
  );
}
