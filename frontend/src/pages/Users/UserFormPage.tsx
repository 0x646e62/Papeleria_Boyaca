// src/pages/users/UserFormPage.tsx
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { Icon } from "../../ui/icons";
import { createUser, getUser, updateUser } from "@/services/userService";
import { UserForm } from "./UserForm";

export default function UserFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [initialData, setInitialData] = useState<any>(null);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit || !id) return;
    setLoading(true);
    setError(null);

    getUser(Number(id))
      .then((data) => {
        setInitialData({
          ...data,
          idRol: String(data.idRol ?? ""),
          contrasena: "", // nunca traemos contraseña
          activo: Boolean(data.activo),
        });
      })
      .catch((err) => {
        console.error("Error cargando usuario:", err);
        setError("No se pudo cargar el usuario. Intenta nuevamente.");
      })
      .finally(() => setLoading(false));
  }, [isEdit, id]);

  const handleSubmit = async (data: any) => {
    try {
      setSaving(true);
      setError(null);

      const payload = { ...data, idRol: Number(data.idRol) };

      if (isEdit) {
        await updateUser(Number(id), payload);
      } else {
        // En creación nunca enviar id si viniera en el objeto
        const { id: _ignore, ...createPayload } = payload;
        await createUser(createPayload);
      }

      navigate("/admin/usuarios");
    } catch (err: any) {
      console.error("Error guardando usuario:", err);
      // Mostrar mensaje legible (403, 400, etc.)
      setError(
        typeof err?.message === "string"
          ? err.message
          : "No se pudo guardar el usuario. Verifica los datos e intenta nuevamente."
      );
    } finally {
      setSaving(false);
    }
  };

  if (isEdit && loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-500">Cargando usuario...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-160px)] w-full items-start md:items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 px-3 py-1 rounded-md bg-lightgray hover:bg-gray-300 text-charcoal transition"
          >
            <Icon name="chevronLeft" /> Volver
          </button>
          <h1 className="text-2xl font-display text-turquoise font-semibold">
            {isEdit ? "Editar Usuario" : "Nuevo Usuario"}
          </h1>
        </div>

        <div className="bg-whitepure rounded-2xl shadow-card w-full p-8">
          {error && (
            <div className="mb-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <UserForm
            key={isEdit ? `edit-${id}` : "new"}
            onSubmit={handleSubmit}
            defaultValues={initialData}
          />

          <div className="mt-4 flex items-center justify-end">
            {saving && (
              <span className="text-sm text-gray-500">
                Guardando cambios...
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}