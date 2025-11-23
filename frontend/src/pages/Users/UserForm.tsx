// src/pages/users/UserForm.tsx
import { useEffect, useState, ChangeEvent } from "react";
import { Icon } from "../../ui/icons";
import { getRoles } from "@/services/roleService";

interface Role {
  id: number;
  nombre: string;
}

interface FormValues {
  nombre: string;
  email: string;
  contrasena?: string;
  idRol: number | string;
  activo: boolean;
}

export function UserForm({
  onSubmit,
  defaultValues,
}: {
  onSubmit: (data: FormValues) => void;
  defaultValues?: any;
}) {
  const [form, setForm] = useState<FormValues>({
    nombre: "",
    email: "",
    contrasena: "",
    idRol: "",
    activo: true,
  });

  const [roles, setRoles] = useState<Role[]>([]);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    getRoles()
      .then((data) => setRoles(data))
      .catch((err) => console.error("Error cargando roles:", err));
  }, []);

  useEffect(() => {
    if (defaultValues) {
      const safeIdRol =
        defaultValues.idRol ??
        defaultValues.rolId ??
        defaultValues.rol?.id ??
        defaultValues.id_rol ??
        "";
      setForm({
        nombre: defaultValues.nombre ?? "",
        email: defaultValues.email ?? "",
        contrasena: "",
        idRol: String(safeIdRol),
        activo: Boolean(defaultValues.activo),
      });
    } else {
      // modo nuevo usuario
      setForm({
        nombre: "",
        email: "",
        contrasena: "",
        idRol: "",
        activo: true,
      });
    }
  }, [defaultValues]);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSelectChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = { ...form, idRol: Number(form.idRol) };
    if (!payload.contrasena) {
      delete payload.contrasena; // no enviar contraseña vacía en edición
    }
    onSubmit(payload);
  };

  return (
    <section className="w-full">
      <form onSubmit={handleSubmit} className="grid gap-6">
        {/* Nombre */}
        <div>
          <label className="block text-sm font-semibold mb-1 text-[var(--color-charcoal)]">
            Nombre completo
          </label>
          <input
            type="text"
            name="nombre"
            value={form.nombre}
            onChange={handleInputChange}
            className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-[var(--color-turquoise)] outline-none"
            required
          />
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-semibold mb-1 text-[var(--color-charcoal)]">
            Correo electrónico
          </label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleInputChange}
            className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-[var(--color-turquoise)] outline-none"
            required
          />
        </div>

        {/* Contraseña en creación */}
        {!defaultValues && (
          <div>
            <label className="block text-sm font-semibold mb-1 text-[var(--color-charcoal)]">
              Contraseña
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="contrasena"
                value={form.contrasena}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-xl p-3 pr-10 focus:ring-2 focus:ring-[var(--color-turquoise)] outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[var(--color-turquoise)]"
              >
                <Icon name={showPassword ? "eyeOff" : "eye"} />
              </button>
            </div>
          </div>
        )}

        {/* Select Roles */}
        <div>
          <label className="block text-sm font-semibold mb-1 text-[var(--color-charcoal)]">
            Rol
          </label>
          <select
            name="idRol"
            value={form.idRol}
            onChange={handleSelectChange}
            className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-[var(--color-turquoise)] outline-none"
            required
          >
            <option value="">Seleccionar rol</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* Activo */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            name="activo"
            checked={form.activo}
            onChange={handleInputChange}
            className="h-4 w-4 accent-[var(--color-turquoise)]"
          />
          <label className="text-sm font-medium">Usuario activo</label>
        </div>

        {/* Botón */}
        <button
          type="submit"
          className="bg-[var(--color-turquoise)] text-white py-2 px-4 rounded-xl hover:bg-[var(--color-coral)] transition flex items-center justify-center gap-2 font-semibold"
        >
          <Icon name="save" /> Guardar Usuario
        </button>
      </form>
    </section>
  );
}
