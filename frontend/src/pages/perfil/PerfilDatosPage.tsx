import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import toast from "react-hot-toast";
import { Icon } from "@/ui/icons";
import { updateUser } from "@/services";
import { useNavigate } from "react-router-dom";

export default function PerfilDatosPage() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // 👇 Autocompletar cuando el user esté disponible
  useEffect(() => {
    if (user) {
      setNombre(user.nombre ?? "");
      setEmail(user.email ?? "");
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const actualizado = await updateUser(user.id, {
        nombre,
        ...(password ? { contrasena: password } : {}), // solo si escribe nueva contraseña
      });
      setUser(actualizado);
      setPassword(""); // limpiar campo contraseña
      toast.success("Datos actualizados ✅");
      // 👇 redirigir después de un breve delay
      setTimeout(() => navigate("/perfil/pedidos"), 1500);
    } catch {
      toast.error("Error al actualizar ❌");
    }
  };

  if (!user) {
    return (
      <p className="p-6 text-gray-500">
        Debes iniciar sesión para ver tus datos.
      </p>
    );
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50">
      <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-lg">
        {/* Flecha para volver */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-turquoise mb-4"
        >
          <Icon name="chevronLeft" size={18} /> Volver
        </button>

        <h2 className="text-xl font-bold text-turquoise mb-6 text-center">
          Mis Datos Personales
        </h2>

        <form onSubmit={handleSubmit} className="grid gap-6 font-inter">
          {/* Nombre editable */}
          <div>
            <label className="block text-sm font-semibold mb-1 text-charcoal">
              Nombre
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none"
              required
            />
          </div>

          {/* Email bloqueado */}
          <div>
            <label className="block text-sm font-semibold mb-1 text-charcoal">
              Correo electrónico
            </label>
            <input
              type="email"
              value={email}
              disabled
              className="w-full border border-gray-300 rounded-xl p-3 bg-gray-100 cursor-not-allowed"
            />
          </div>

          {/* Contraseña editable */}
          <div>
            <label className="block text-sm font-semibold mb-1 text-charcoal">
              Contraseña (opcional)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              Déjalo vacío si no deseas cambiar la contraseña.
            </p>
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-4 py-2 border rounded-xl hover:bg-gray-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-turquoise text-white py-2 px-4 rounded-xl hover:bg-coral transition flex items-center justify-center gap-2 font-semibold"
            >
              <Icon name="save" /> Guardar cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
