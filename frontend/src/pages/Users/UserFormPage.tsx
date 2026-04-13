import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { Icon } from "../../ui/icons";
import { createUser, getUser, updateUser } from "@/services/userService";
import { UserForm } from "./UserForm";
import { supabase } from "@/supabaseClient";


export default function UserFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [initialData, setInitialData] = useState<any>(null);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  useEffect(() => {
    if (!isEdit || !id) return;
    setLoading(true);
    getUser(Number(id))
      .then((data) => {
        setInitialData({
          ...data,
          idRol: String(data.idRol ?? ""),
          activo: Boolean(data.activo),
        });
      })
      .catch(() => setError("No se pudo cargar el usuario."))
      .finally(() => setLoading(false));
  }, [isEdit, id]);

  const handleSubmit = async (data: any) => {
    setSaving(true);
    setError(null);
    try {
      if (isEdit) {
        await updateUser(Number(id), data);
        toast.success("✅ Usuario actualizado correctamente");
      } else {
        await createUser({
          nombre: data.nombre,
          email: data.email,
          password: data.password,
          idRol: Number(data.idRol),
        });
        toast.success("✅ Usuario creado correctamente");
      }
      setTimeout(() => navigate("/admin/usuarios"), 1500);
    } catch (err: any) {
      const msg = typeof err?.message === "string"
        ? err.message
        : "Error guardando el usuario";
      setError(msg);
      toast.error("❌ " + msg);
    } finally {
      setSaving(false);
    }
  };

  // ✅ Enviar correo de reset contraseña
  const handleResetPassword = async () => {
    if (!initialData?.email) return;

    setSendingReset(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        initialData.email,
        { redirectTo: `${window.location.origin}/reset-password` }
      );

      if (error) throw error;

      toast.success(`📧 Correo de recuperación enviado a ${initialData.email}`);
    } catch (err: any) {
      toast.error("Error enviando correo de recuperación");
    } finally {
      setSendingReset(false);
    }
  };

  if (isEdit && loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Icon name="spinner" className="animate-spin mr-2" />
        <p className="text-gray-500">Cargando usuario...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-160px)] w-full flex items-start md:items-center justify-center p-4 sm:p-6">
      <Toaster position="top-center" />
      <div className="w-full max-w-2xl">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-charcoal transition"
          >
            <Icon name="chevronLeft" size={16} /> Volver
          </button>
          <h1 className="text-xl sm:text-2xl font-semibold text-turquoise">
            {isEdit ? "Editar Usuario" : "Nuevo Usuario"}
          </h1>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-md w-full p-5 sm:p-8">
          {error && (
            <div className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-red-700">
              ⚠️ {error}
            </div>
          )}

          <UserForm
            key={isEdit ? `edit-${id}` : "new"}
            onSubmit={handleSubmit}
            defaultValues={initialData}
            isEdit={isEdit}
          />

          {/* ✅ Botón reset contraseña — solo en edición */}
          {isEdit && initialData?.email && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <p className="text-sm text-gray-500 mb-3">
                ¿El usuario olvidó su contraseña?
              </p>
              <button
                onClick={handleResetPassword}
                disabled={sendingReset}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition ${
                  sendingReset
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "border-turquoise text-turquoise hover:bg-turquoise hover:text-white"
                }`}
              >
                <Icon name="mail" size={16} />
                {sendingReset
                  ? "Enviando..."
                  : "Enviar correo de recuperación"}
              </button>
            </div>
          )}

          {saving && (
            <p className="mt-3 text-gray-400 text-center">Guardando...</p>
          )}
        </div>
      </div>
    </div>
  );
}