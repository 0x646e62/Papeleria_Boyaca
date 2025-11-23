// src/pages/role/RoleFormPage.tsx
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { Icon } from "../../ui/icons";
import { createRole, getRole, updateRole } from "@/services/roleService";
import { RoleForm } from "./RoleForm";


export default function RoleFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [initialData, setInitialData] = useState<any>(null);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!isEdit || !id) return;
    setLoading(true);
    getRole(Number(id))
      .then((data) => setInitialData(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [isEdit, id]);

  const handleSubmit = async (data: any) => {
    try {
      if (isEdit) await updateRole(Number(id), data);
      else await createRole(data);
      navigate("/admin/roles");
    } catch (err) {
      console.error(err);
    }
  };

  if (isEdit && loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-500">Cargando rol...</p>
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
            {isEdit ? "Editar Rol" : "Nuevo Rol"}
          </h1>
        </div>

        <div className="bg-whitepure rounded-2xl shadow-card w-full p-8">
          <RoleForm
            key={isEdit ? `edit-${id}` : "new"}
            onSubmit={handleSubmit}
            defaultValues={initialData}
          />
        </div>
      </div>
    </div>
  );
}
