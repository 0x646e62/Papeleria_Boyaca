import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { Icon } from "@/ui/icons";
import { DireccionEnvioForm, DireccionFormValues } from "./DireccionEnvioForm";
import { createDireccion, getDireccion, updateDireccion } from "@/services/direccionEnvioService";
import { DireccionEnvio } from "@/types";
import toast from "react-hot-toast";

export default function DireccionEnvioFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [initialData, setInitialData] = useState<Partial<DireccionEnvio> | null>(null);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!isEdit || !id) return;
    setLoading(true);
    getDireccion(Number(id))
      .then((data) => setInitialData(data))
      .catch(() => toast.error("Error al cargar dirección ❌"))
      .finally(() => setLoading(false));
  }, [isEdit, id]);

  const handleSubmit = async (data: DireccionFormValues) => {
    try {
      if (isEdit) await updateDireccion(Number(id), data);
      else await createDireccion(data);
      navigate("/admin/direccionesenvio");
      toast.success("Dirección guardada ✅");
    } catch (err) {
      console.error(err);
      toast.error("Error al guardar dirección ❌");
    }
  };

  if (isEdit && loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Icon name="spinner" className="animate-spin mr-2 text-turquoise" />
        <p className="text-gray-500">Cargando dirección...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-160px)] w-full items-start md:items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        {/* Cabecera con botón volver a la izquierda */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 px-3 py-1 rounded-md bg-lightgray hover:bg-gray-300 text-charcoal transition"
          >
            <Icon name="chevronLeft" /> Volver
          </button>
          <h1 className="text-2xl font-display text-turquoise font-semibold">
            {isEdit ? "Editar dirección" : "Nueva dirección"}
          </h1>
        </div>

        {/* Card centrada */}
        <div className="bg-whitepure rounded-2xl shadow-card w-full p-8">
          <DireccionEnvioForm
            key={isEdit ? `edit-${id}` : "new"}
            onSubmit={handleSubmit}
            defaultValues={initialData}
            onCancel={() => navigate("/admin/direccionesenvio")}
          />
        </div>
      </div>
    </div>
  );
}
