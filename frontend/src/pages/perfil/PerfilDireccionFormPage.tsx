import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { DireccionEnvio } from "@/types";
import {
  createDireccion,
  updateDireccion,
  getDireccion,
} from "@/services/direccionEnvioService";
import { Icon } from "@/ui/icons";
import toast from "react-hot-toast";

export default function PerfilDireccionFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState<Partial<DireccionEnvio>>({
    direccion: "",
    ciudad: "",
    pais: "",
    codigoPostal: "",
    activo: true,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      setLoading(true);
      getDireccion(Number(id))
        .then((d) => setForm(d))
        .catch(() => toast.error("Error al cargar dirección ❌"))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCheckbox = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, activo: e.target.checked });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      if (id) {
        await updateDireccion(Number(id), form);
        toast.success("Dirección actualizada ✅");
      } else {
        await createDireccion({ ...form, usuarioId: user.id });
        toast.success("Dirección creada ✅");
      }
      navigate("/perfil/direcciones");
    } catch {
      toast.error("Error al guardar ❌");
    }
  };

  if (loading) return <p className="p-6">Cargando dirección...</p>;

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
          {id ? "Editar Dirección" : "Nueva Dirección"}
        </h2>

        <form onSubmit={handleSubmit} className="grid gap-6 font-inter">
          {/* Dirección */}
          <div>
            <label className="block text-sm font-semibold mb-1 text-charcoal">Dirección</label>
            <input
              type="text"
              name="direccion"
              value={form.direccion ?? ""}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none"
              required
            />
          </div>

          {/* Ciudad */}
          <div>
            <label className="block text-sm font-semibold mb-1 text-charcoal">Ciudad</label>
            <input
              type="text"
              name="ciudad"
              value={form.ciudad ?? ""}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none"
              required
            />
          </div>

          {/* País */}
          <div>
            <label className="block text-sm font-semibold mb-1 text-charcoal">País</label>
            <input
              type="text"
              name="pais"
              value={form.pais ?? ""}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none"
              required
            />
          </div>

          {/* Código Postal */}
          <div>
            <label className="block text-sm font-semibold mb-1 text-charcoal">Código Postal</label>
            <input
              type="text"
              name="codigoPostal"
              value={form.codigoPostal ?? ""}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none"
            />
          </div>

          {/* Activo */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.activo ?? true}
              onChange={handleCheckbox}
              className="h-4 w-4 text-turquoise border-gray-300 rounded"
            />
            <label className="text-sm text-charcoal">Dirección activa</label>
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
              <Icon name="save" /> Guardar dirección
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
