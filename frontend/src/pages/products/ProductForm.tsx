import { useState, useEffect } from "react";
import { Icon } from "../../ui/icons";
import { getCategories } from "@/services/categoryService";
import { Producto } from "@/types";
import toast from "react-hot-toast";

// 🔹 Usamos Omit para no duplicar campos no editables
export type ProductFormValues = Omit<Producto, "id" | "fechaCreacion">;

export function ProductForm({
  onSubmit,
  defaultValues,
}: {
  onSubmit: (data: ProductFormValues) => void;
  defaultValues?: Partial<ProductFormValues> | null;
}) {
  const [form, setForm] = useState<ProductFormValues>({
    nombre: defaultValues?.nombre ?? "",
    descripcion: defaultValues?.descripcion ?? "",
    precio: defaultValues?.precio ?? 0,
    stock: defaultValues?.stock ?? 0,
    imagenUrl: defaultValues?.imagenUrl ?? "",
    idCategoria: defaultValues?.idCategoria ?? 0,
    activo: defaultValues?.activo ?? true,
  });

  const [categories, setCategories] = useState<{ id: number; nombre: string }[]>([]);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => toast.error("Error al cargar categorías ❌"));
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      onSubmit(form);
    } catch {
      toast.error("Error al enviar el formulario ❌");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 font-inter">
      {/* Nombre */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">Nombre del producto</label>
        <input
          type="text"
          value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none"
          required
        />
      </div>

      {/* Descripción */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">Descripción</label>
        <textarea
          value={form.descripcion}
          onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
          className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none resize-none"
          rows={3}
        />
      </div>

      {/* Precio */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">Precio</label>
        <input
          type="number"
          value={form.precio}
          onChange={(e) => setForm({ ...form, precio: Number(e.target.value) })}
          className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none"
          required
        />
      </div>

      {/* Stock */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">Stock</label>
        <input
          type="number"
          value={form.stock ?? 0}
          onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
          className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none"
          required
        />
      </div>

      {/* Imagen */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">Imagen URL</label>
        <input
          type="text"
          value={form.imagenUrl ?? ""}
          onChange={(e) => setForm({ ...form, imagenUrl: e.target.value })}
          className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none"
        />
      </div>

      {/* Categoría */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">Categoría</label>
        <select
          value={form.idCategoria ?? 0}
          onChange={(e) => setForm({ ...form, idCategoria: Number(e.target.value) })}
          className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none"
          required
        >
          <option value={0}>Seleccione una categoría</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
      </div>

      {/* Activo */}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={form.activo ?? true}
          onChange={(e) => setForm({ ...form, activo: e.target.checked })}
          className="h-4 w-4 text-turquoise border-gray-300 rounded"
        />
        <label className="text-sm text-charcoal">Activo</label>
      </div>

      <button
        type="submit"
        className="bg-turquoise text-white py-2 px-4 rounded-xl hover:bg-coral transition flex items-center justify-center gap-2 font-semibold"
      >
        <Icon name="save" /> Guardar producto
      </button>
    </form>
  );
}
