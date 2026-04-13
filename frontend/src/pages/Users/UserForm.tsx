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
  password?: string;
  idRol: number | string;
  activo: boolean;
}

export function UserForm({
  onSubmit,
  defaultValues,
  isEdit = false,
}: {
  onSubmit: (data: FormValues) => void;
  defaultValues?: any;
  isEdit?: boolean;
}) {
  const [form, setForm] = useState<FormValues>({
    nombre: "",
    email: "",
    password: "",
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
      setForm({
        nombre: defaultValues.nombre ?? "",
        email: defaultValues.email ?? "",
        password: "",
        idRol: String(defaultValues.idRol ?? ""),
        activo: Boolean(defaultValues.activo),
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
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = { ...form, idRol: Number(form.idRol) };
    if (!payload.password) delete payload.password;
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">

      {/* Nombre */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">
          Nombre completo
        </label>
        <input
          type="text"
          name="nombre"
          value={form.nombre}
          onChange={handleInputChange}
          required
          placeholder="Ej: Juan Pérez"
          className="w-full border rounded-xl p-3 focus:border-turquoise focus:ring-2 focus:ring-lavender outline-none"
        />
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">
          Correo electrónico
        </label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleInputChange}
          required
          placeholder="correo@ejemplo.com"
          disabled={isEdit} // ✅ no permitir cambiar email en edición
          className={`w-full border rounded-xl p-3 focus:border-turquoise focus:ring-2 focus:ring-lavender outline-none ${
            isEdit ? "bg-gray-100 cursor-not-allowed text-gray-500" : ""
          }`}
        />
        {isEdit && (
          <p className="text-xs text-gray-400 mt-1">
            El correo no se puede modificar
          </p>
        )}
      </div>

      {/* Contraseña — solo en creación */}
      {!isEdit && (
        <div>
          <label className="block text-sm font-semibold mb-1 text-charcoal">
            Contraseña
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleInputChange}
              required
              placeholder="Mínimo 6 caracteres"
              className="w-full border rounded-xl p-3 pr-10 focus:border-turquoise focus:ring-2 focus:ring-lavender outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal hover:text-turquoise"
            >
              <Icon name={showPassword ? "eyeOff" : "eye"} />
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            El usuario podrá cambiarla desde "Olvidé mi contraseña"
          </p>
        </div>
      )}

      {/* Rol */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">
          Rol
        </label>
        <select
          name="idRol"
          value={form.idRol}
          onChange={handleSelectChange}
          required
          className="w-full border rounded-xl p-3 focus:border-turquoise outline-none"
        >
          <option value="">Seleccionar rol</option>
          {roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.nombre}
            </option>
          ))}
        </select>
      </div>

      {/* Activo — solo en edición */}
      {isEdit && (
        <div className="flex items-center gap-3 p-3 border rounded-xl">
          <input
            type="checkbox"
            name="activo"
            id="activo"
            checked={form.activo}
            onChange={handleInputChange}
            className="h-4 w-4 accent-turquoise"
          />
          <label htmlFor="activo" className="text-sm font-medium text-charcoal cursor-pointer">
            Usuario activo
          </label>
        </div>
      )}

      {/* Botón */}
      <button
        type="submit"
        className="w-full sm:w-auto flex items-center justify-center gap-2 bg-turquoise text-white py-3 px-6 rounded-xl hover:bg-coral transition font-semibold"
      >
        <Icon name="save" />
        {isEdit ? "Guardar cambios" : "Crear usuario"}
      </button>

    </form>
  );
}