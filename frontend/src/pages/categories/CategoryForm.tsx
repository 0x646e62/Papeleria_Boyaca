import { useState } from "react";
import { Icon } from "../../ui/icons";
import { Categoria } from "@/types";
import toast from "react-hot-toast";

// 🔹 Usamos Omit para no duplicar la interfaz
export type CategoryFormValues = Omit<Categoria, "id">;

export function CategoryForm({
  onSubmit,
  defaultValues,
}: {
  onSubmit: (data: CategoryFormValues) => void;
  defaultValues?: Partial<CategoryFormValues> | null;
}) {
  const [form, setForm] = useState<CategoryFormValues>({
    nombre: defaultValues?.nombre ?? "",
    descripcion: defaultValues?.descripcion ?? "",
    activo: defaultValues?.activo ?? true,
    imagen: defaultValues?.imagen ?? "", // aunque no lo uses en backend, queda opcional
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      onSubmit({
        nombre: form.nombre.trim(),
        descripcion: form.descripcion?.trim(),
        activo: form.activo,
        imagen: form.imagen,
      });
    } catch {
      toast.error("Error al enviar el formulario ❌");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 font-inter">
      {/* Nombre */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">
          Nombre de la categoría
        </label>
        <input
          type="text"
          value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none"
          required
        />
      </div>

      {/* Descripción */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">
          Descripción
        </label>
        <textarea
          value={form.descripcion}
          onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
          className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none resize-none"
          rows={3}
        />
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

      {/* Botón */}
      <button
        type="submit"
        className="bg-turquoise text-white py-2 px-4 rounded-xl hover:bg-coral transition flex items-center justify-center gap-2 font-semibold"
      >
        <Icon name="save" /> Guardar categoría
      </button>
    </form>
  );
}
