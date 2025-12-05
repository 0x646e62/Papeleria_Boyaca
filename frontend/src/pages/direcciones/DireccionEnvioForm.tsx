import { useEffect, useState } from "react";
import { DireccionEnvio, Usuario } from "@/types";
import { getUsers } from "@/services/userService";
import toast from "react-hot-toast";
import { Icon } from "@/ui/icons";

export type DireccionFormValues = Omit<DireccionEnvio, "id">;

export function DireccionEnvioForm({
  onSubmit,
  defaultValues,
  onCancel,
}: {
  onSubmit: (data: DireccionFormValues) => void;
  defaultValues?: Partial<DireccionFormValues> | null;
  onCancel?: () => void;
}) {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [form, setForm] = useState<DireccionFormValues>({
  usuarioId: defaultValues?.usuarioId ?? 0,
  direccion: defaultValues?.direccion ?? "",
  pais: defaultValues?.pais ?? "",
  ciudad: defaultValues?.ciudad ?? "",
  codigoPostal: defaultValues?.codigoPostal ?? "",
  activo: defaultValues?.activo ?? true,
});

  useEffect(() => {
    getUsers().then(setUsuarios);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      onSubmit({
        usuarioId: form.usuarioId,
        direccion: form.direccion.trim(),
        pais: form.pais.trim(),
        ciudad: form.ciudad.trim(),
        codigoPostal: form.codigoPostal.trim(),
        activo: form.activo,
      });
    } catch {
      toast.error("Error al enviar la dirección ❌");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 font-inter">
      {/* Usuario */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">Usuario</label>
        <select
          value={form.usuarioId}
          onChange={(e) => setForm({ ...form, usuarioId: Number(e.target.value) })}
          className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none"
          required
        >
          <option value="">Seleccione usuario</option>
          {usuarios.map((u) => (
            <option key={u.id} value={u.id}>
              {u.nombre} ({u.email})
            </option>
          ))}
        </select>
      </div>

      {/* Dirección */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">Dirección</label>
        <input
          type="text"
          value={form.direccion}
          onChange={(e) => setForm({ ...form, direccion: e.target.value })}
          className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none"
          required
        />
      </div>

      {/* País */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">País</label>
        <input
          type="text"
          value={form.pais}
          onChange={(e) => setForm({ ...form, pais: e.target.value })}
          className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none"
          required
        />
      </div>

      {/* Ciudad */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">Ciudad</label>
        <input
          type="text"
          value={form.ciudad}
          onChange={(e) => setForm({ ...form, ciudad: e.target.value })}
          className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none"
          required
        />
      </div>

      {/* Código Postal */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">Código Postal</label>
        <input
          type="text"
          value={form.codigoPostal}
          onChange={(e) => setForm({ ...form, codigoPostal: e.target.value })}
          className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none"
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

      {/* Botones */}
      <div className="flex justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border rounded-xl hover:bg-gray-100"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          className="bg-turquoise text-white py-2 px-4 rounded-xl hover:bg-coral transition flex items-center justify-center gap-2 font-semibold"
        >
          <Icon name="save" /> Guardar dirección
        </button>
      </div>
    </form>
  );
}

export default DireccionEnvioForm;