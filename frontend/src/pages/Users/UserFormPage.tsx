import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { Icon } from "../../ui/icons";
import { UserForm } from "./UserForm";
import { createUser, getUser, updateUser } from "./userService";

export default function UserFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [initialData, setInitialData] = useState<any>(null);

  useEffect(() => {
    if (isEdit) {
      getUser(Number(id))
        .then(setInitialData)
        .catch((err) => console.error("❌ Error al cargar usuario:", err));
    }
  }, [id]);

  const handleSubmit = async (data: any) => {
    try {
      if (isEdit) await updateUser(Number(id), data);
      else await createUser(data);
      navigate("/admin/usuarios");
    } catch (err) {
      console.error("❌ Error al guardar usuario:", err);
    }
  };

  return (
    <div className="min-h-[85vh] flex justify-center items-center bg-[var(--color-lightgray)]">
      <section className="bg-white rounded-2xl shadow-md w-full max-w-2xl p-8">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="text-[var(--color-turquoise)] hover:underline flex items-center gap-1"
          >
            <Icon name="chevronLeft" /> Volver
          </button>
          <h1 className="text-2xl font-display text-[var(--color-turquoise)] font-semibold">
            {isEdit ? "Editar Usuario" : "Nuevo Usuario"}
          </h1>
        </div>
        <UserForm onSubmit={handleSubmit} defaultValues={initialData} />
      </section>
    </div>
  );
}