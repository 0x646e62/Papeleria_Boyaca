import { useEffect, useState, ChangeEvent } from "react";
import { Icon } from "../../ui/icons";

export function UserForm({
  onSubmit,
  defaultValues,
}: {
  onSubmit: (data: any) => void;
  defaultValues?: any;
}) {
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    contrasena: "",
    idRol: "",
    activo: true,
  });

  useEffect(() => {
    if (defaultValues) setForm(defaultValues);
  }, [defaultValues]);

  // ✅ Handler solo para inputs (incluye checkbox)
  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // ✅ Handler solo para selects
  const handleSelectChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <div>
        <label className="block text-sm font-medium mb-1">Nombre completo</label>
        <input
          type="text"
          name="nombre"
          value={form.nombre}
          onChange={handleInputChange}
          className="w-full border border-gray-300 rounded-xl p-2"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Correo electrónico</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleInputChange}
          className="w-full border border-gray-300 rounded-xl p-2"
          required
        />
      </div>

      {!defaultValues && (
        <div>
          <label className="block text-sm font-medium mb-1">Contraseña</label>
          <input
            type="password"
            name="contrasena"
            value={form.contrasena}
            onChange={handleInputChange}
            className="w-full border border-gray-300 rounded-xl p-2"
            required
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-1">Rol</label>
        <select
          name="idRol"
          value={form.idRol}
          onChange={handleSelectChange}
          className="w-full border border-gray-300 rounded-xl p-2"
        >
          <option value="">Seleccionar rol</option>
          <option value="1">Administrador</option>
          <option value="2">Vendedor</option>
          <option value="3">Operario</option>
        </select>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          name="activo"
          checked={form.activo}
          onChange={handleInputChange}
          className="h-4 w-4"
        />
        <label>Usuario activo</label>
      </div>

      <button
        type="submit"
        className="bg-[var(--color-turquoise)] text-white py-2 px-4 rounded-xl hover:opacity-90 flex items-center justify-center gap-2"
      >
        <Icon name="save" /> Guardar Usuario
      </button>
    </form>
  );
}
