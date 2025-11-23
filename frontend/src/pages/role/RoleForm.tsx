// src/pages/role/RoleForm.tsx
import { useState } from "react";
import { Icon } from "../../ui/icons";

interface RoleFormValues {
  nombre: string;
  descripcion?: string;
  activo?: boolean;
}

export function RoleForm({ onSubmit, defaultValues }: { onSubmit: (data: RoleFormValues) => void; defaultValues?: Partial<RoleFormValues> | null }) {
  const [form, setForm] = useState<RoleFormValues>({
    nombre: defaultValues?.nombre ?? "",
    descripcion: defaultValues?.descripcion ?? "",
    activo: defaultValues?.activo ?? true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      nombre: form.nombre.trim(),
      descripcion: form.descripcion?.trim(),
      activo: form.activo,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 font-inter">
      {/* Nombre */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">Nombre del rol</label>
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

      {/* Activo */}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={form.activo}
          onChange={(e) => setForm({ ...form, activo: e.target.checked })}
          className="h-4 w-4 text-turquoise border-gray-300 rounded"
        />
        <label className="text-sm text-charcoal">Activo</label>
      </div>

      <button type="submit" className="bg-turquoise text-white py-2 px-4 rounded-xl hover:bg-coral transition flex items-center justify-center gap-2 font-semibold">
        <Icon name="save" /> Guardar rol
      </button>
    </form>
  );
}
