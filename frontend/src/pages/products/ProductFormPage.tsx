import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { Icon } from "../../ui/icons";
import { ProductForm, ProductFormValues } from "./ProductForm";
import { createProduct, getProduct, updateProduct } from "@/services/productService";
import { Producto } from "@/types";
import toast from "react-hot-toast";

export default function ProductFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [initialData, setInitialData] = useState<Partial<Producto> | null>(null);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!isEdit || !id) return;
    setLoading(true);
    getProduct(Number(id))
      .then((data) => setInitialData(data))
      .catch(() => toast.error("Error al cargar producto ❌"))
      .finally(() => setLoading(false));
  }, [isEdit, id]);

  const handleSubmit = async (data: ProductFormValues) => {
    try {
      if (isEdit) {
        await updateProduct(Number(id), data);
      } else {
        await createProduct(data);
      }
      navigate("/admin/productos");
      toast.success("Producto guardado ✅");
    } catch (err) {
      console.error(err);
      toast.error("Error al guardar producto ❌");
    }
  };

  if (isEdit && loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Icon name="spinner" className="animate-spin mr-2 text-turquoise" />
        <p className="text-gray-500">Cargando producto...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-160px)] w-full items-start md:items-center justify-center p-6">
      <div className="w-full max-w-3xl">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 px-3 py-1 rounded-md bg-lightgray hover:bg-gray-300 text-charcoal transition"
          >
            <Icon name="chevronLeft" /> Volver
          </button>
          <h1 className="text-2xl font-display text-turquoise font-semibold">
            {isEdit ? "Editar producto" : "Nuevo producto"}
          </h1>
        </div>

        <div className="bg-whitepure rounded-2xl shadow-card w-full p-8">
          <ProductForm
            key={isEdit ? `edit-${id}` : "new"}
            onSubmit={handleSubmit}
            defaultValues={initialData}
          />
        </div>
      </div>
    </div>
  );
}
