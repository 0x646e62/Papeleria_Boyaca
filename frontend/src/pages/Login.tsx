import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { Icon } from "@/ui/icons";
import { authService } from "../services/authService";
import { useInvisibleRecaptcha } from "../hooks/useInvisibleRecaptcha";
import {
  loginAttempts,
  MAX_ATTEMPTS,
  LOCKOUT_MINUTES,
} from "../services/apiClient";

interface LoginForm {
  email: string;
  password: string;
}

export function Login() {
  const navigate = useNavigate();

  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<LoginForm>({ email: "", password: "" });

  const { execute } = useInvisibleRecaptcha({
    containerId: "recaptcha-container",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // ✅ Verificar bloqueo DENTRO del handler, no fuera
    if (loginAttempts.isLocked()) {
      toast.error(
        `Demasiados intentos. Espera ${loginAttempts.minutesRemaining()} minuto(s).`,
      );
      return;
    }

    setLoading(true);

    try {
      const recaptchaToken = await execute();

      if (!recaptchaToken) {
        toast.error("Error validando reCAPTCHA");
        return;
      }

      const response = await authService.login({
        email: form.email,
        password: form.password,
        recaptchaToken,
      });

      const user = response.user;

      // ✅ Reset intentos al login exitoso
      loginAttempts.reset();
      setForm({ email: "", password: "" });

      if (user?.role === "ADMIN") {
        navigate("/admin");
      } else {
        navigate("/perfil");
      }

      toast.success("🎉 Inicio de sesión exitoso");
    } catch (err: any) {
      console.error("❌ Error login:", err);

      // ✅ Incrementar intentos fallidos
      const attempts = loginAttempts.increment();
      const remaining = MAX_ATTEMPTS - attempts;

      const data = err?.response?.data;
      const msg =
        typeof data === "string"
          ? data
          : data?.message || data?.error || "Credenciales incorrectas";

      if (loginAttempts.isLocked()) {
        toast.error(
          `Demasiados intentos fallidos. Bloqueado por ${LOCKOUT_MINUTES} minutos.`,
        );
      } else {
        toast.error(`${msg}. Intentos restantes: ${remaining}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toaster position="top-center" />

      <div id="recaptcha-container"></div>

      <main className="flex-1 min-h-[85vh] flex items-center justify-center bg-lightgray px-4 sm:px-6 lg:px-8">
        <div className="bg-whitepure rounded-2xl shadow-card w-full max-w-md sm:max-w-lg md:max-w-xl px-6 py-6 sm:px-10 sm:py-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-turquoise mb-2">
            Iniciar Sesión
          </h2>

          <p className="text-center text-xs sm:text-sm text-charcoal mb-6 sm:mb-8">
            Ingresa con tu correo y contraseña
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <input
              name="email"
              type="email"
              placeholder="Correo electrónico"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border rounded-lg focus:border-turquoise focus:ring-2 focus:ring-lavender outline-none"
            />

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
            <div className="text-right -mt-2">
              <Link
                to="/forgot-password"
                className="text-sm text-turquoise hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg font-semibold text-white transition ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-coral hover:bg-[#ff5722]"
              }`}
            >
              {loading ? "Iniciando..." : "Ingresar"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-charcoal">
            ¿No tienes cuenta?{" "}
            <Link
              to="/register"
              className="text-turquoise font-semibold hover:underline"
            >
              Crear cuenta
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
