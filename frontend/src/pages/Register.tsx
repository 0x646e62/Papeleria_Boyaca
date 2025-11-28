// src/pages/Register.tsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { Icon } from "@/ui/icons";
import { authService } from "@/services/authService";
import { useInvisibleRecaptcha } from "@/hooks/useInvisibleRecaptcha";
import { getUsuarioByEmail } from "@/services/userService"; // 👈 nuevo import

interface RegisterForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  recaptchaToken: string;
}

export function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState<RegisterForm>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    recaptchaToken: "",
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  // 👇 Hook del captcha
  const { execute, ready } = useInvisibleRecaptcha({
    containerId: "recaptcha-register",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!ready) {
      toast.error("⚙️ reCAPTCHA cargando...");
      return;
    }

    if (form.password !== form.confirmPassword) {
      toast.error("❌ Las contraseñas no coinciden");
      return;
    }

    setLoading(true);
    try {
      // 👇 Ejecutar captcha
      const token = await execute();
      console.log("🔑 reCAPTCHA token generado:", token);

      if (!token) {
        toast.error("🤖 Error al validar captcha.");
        setLoading(false);
        return;
      }

      // 👇 Registrar en auth
      const res = await authService.register({
        nombre: form.name,
        email: form.email,
        password: form.password,
        recaptchaToken: token,
      });

      // 👇 Sincronizar con usuarios_service para obtener idUsuario
      try {
        const usuario = await getUsuarioByEmail(form.email);
        localStorage.setItem("papeleria_user", JSON.stringify(usuario));
      } catch (err) {
        console.error("Error sincronizando usuario:", err);
        toast.error("⚠️ No se pudo sincronizar el usuario con el servicio de usuarios");
      }

      // 👇 Usar el mensaje que devuelve el backend
      toast.success("🎉 " + (res.message ?? "Cuenta creada correctamente"));
      setTimeout(() => navigate("/login"), 1200);
    } catch (err: any) {
      toast.error("❌ Error al registrar. " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toaster position="top-center" />
      <main className="flex-1 min-h-[85vh] flex items-center justify-center bg-lightgray py-4 sm:py-6">
        <div className="bg-whitepure rounded-2xl shadow-card w-full max-w-md px-8 py-6 sm:px-12 sm:py-8">
          <h2 className="text-3xl font-bold text-center text-turquoise mb-2">
            Crear Cuenta
          </h2>
          <p className="text-center text-sm text-charcoal mb-8">
            Regístrate para continuar
          </p>

          <form onSubmit={handleRegister} className="space-y-5">
            {/* Nombre completo */}
            <input
              name="name"
              type="text"
              placeholder="Nombre completo"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border rounded-lg focus:border-turquoise focus:ring-2 focus:ring-lavender outline-none"
            />

            {/* Email */}
            <input
              name="email"
              type="email"
              placeholder="Correo electrónico"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border rounded-lg focus:border-turquoise focus:ring-2 focus:ring-lavender outline-none"
            />

            {/* Contraseña */}
            <div className="relative">
              <input
                name="password"
                type={showPass ? "text" : "password"}
                placeholder="Contraseña"
                value={form.password}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border rounded-lg pr-10 focus:border-turquoise focus:ring-2 focus:ring-lavender outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal hover:text-turquoise"
              >
                <Icon name={showPass ? "eyeOff" : "eye"} size={20} />
              </button>
            </div>

            {/* Confirmar contraseña */}
            <div className="relative">
              <input
                name="confirmPassword"
                type={showPass ? "text" : "password"}
                placeholder="Confirmar contraseña"
                value={form.confirmPassword}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border rounded-lg pr-10 focus:border-turquoise focus:ring-2 focus:ring-lavender outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal hover:text-turquoise"
              >
                <Icon name={showPass ? "eyeOff" : "eye"} size={20} />
              </button>
            </div>

            {/* reCAPTCHA container */}
            <div id="recaptcha-register"></div>

            {/* Botón registrar */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg font-semibold text-white transition ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-coral hover:bg-[#ff5722]"
              }`}
            >
              {loading ? "Creando cuenta..." : "Registrarse"}
            </button>
          </form>

          {/* Link login */}
          <p className="mt-6 text-center text-sm text-charcoal">
            ¿Ya tienes cuenta?{" "}
            <Link
              to="/login"
              className="text-turquoise font-semibold hover:underline"
            >
              Iniciar sesión
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
