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

  useEffect(() => {
    if (!isEdit || !id) return;
    setLoading(true);
    getUser(Number(id))
      .then((data) => {
        // 👇 ya no necesitas resolver idRol aquí, porque el userService lo normaliza
        setInitialData({
          ...data,
          idRol: String(data.idRol ?? ""),
          contrasena: "",
          activo: Boolean(data.activo),
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [isEdit, id]);

  const handleSubmit = async (data: any) => {
    try {
      const payload = { ...data, idRol: Number(data.idRol) };
      if (isEdit) await updateUser(Number(id), payload);
      else await createUser(payload);
      navigate("/admin/usuarios");
    } catch (err) {
      console.error(err);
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
          <UserForm
            key={isEdit ? `edit-${id}` : "new"}
            onSubmit={handleSubmit}
            defaultValues={initialData}
          />
        </div>
      </div>
    </div>
  );
}
