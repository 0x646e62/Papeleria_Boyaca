import { useState } from "react";
import { Link } from "react-router-dom";
import { MainLayout } from "../layouts/MainLayout";
import toast, { Toaster } from "react-hot-toast";
import { useInvisibleRecaptcha } from "../hooks/useInvisibleRecaptcha";
import { Icon } from "../ui/icons";

export function Register() {
  const { execute, ready } = useInvisibleRecaptcha({
    containerId: "recaptcha-register",
  });

  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    contrasena: "",
    confirmar: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!ready) {
      toast.error("⚙️ reCAPTCHA aún cargando. Espera un momento...");
      return;
    }

    if (!form.nombre.trim() || !form.email.trim()) {
      toast.error("📋 Todos los campos son obligatorios.");
      return;
    }

    if (form.contrasena.trim().length < 6) {
      toast.error("🔐 La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (form.contrasena !== form.confirmar) {
      toast.error("🔐 Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    const token = await execute();

    if (!token) {
      toast.error("🤖 Error al validar el captcha. Intenta de nuevo.");
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000); // 10 segundos de espera máx.

    const loadingToast = toast.loading("⏳ Creando tu cuenta...");

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre: form.nombre,
            email: form.email,
            password: form.contrasena,
            recaptchaToken: token,
          }),
          signal: controller.signal,
        }
      );

      clearTimeout(timeout);

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Error desconocido");
      }

      toast.success("🎉 ¡Cuenta creada con éxito! Revisa tu correo 📩", {
        id: loadingToast,
      });
      setForm({ nombre: "", email: "", contrasena: "", confirmar: "" });
    } catch (err: any) {
      clearTimeout(timeout);
      console.error(err);

      if (err.name === "AbortError") {
        toast.error("⚠️ Tiempo de espera agotado. Intenta nuevamente.", {
          id: loadingToast,
        });
      } else {
        toast.error("❌ Error al registrar usuario o servidor no disponible.", {
          id: loadingToast,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toaster position="top-center" />
      <main className="min-h-screen flex items-center justify-center bg-[var(--color-lightgray)] py-4">
        <div className="bg-white rounded-2xl shadow-lg w-full max-w-lg  px-8 sm:px-12 py-6 sm:py-8">
          <h2 className="text-3xl font-bold text-center text-[var(--color-charcoal)] mb-2">
            Crear cuenta
          </h2>
          <p className="text-center text-sm text-gray-500 mb-8">
            Únete a Papelería Boyacá y sé parte de nuestra comunidad creativa ✨
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <input
              name="nombre"
              type="text"
              placeholder="Nombre completo"
              value={form.nombre}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border rounded-lg focus:border-[var(--color-turquoise)] focus:ring-2 focus:ring-[var(--color-lavender)] outline-none"
            />

            <input
              name="email"
              type="email"
              placeholder="Correo electrónico"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border rounded-lg focus:border-[var(--color-turquoise)] focus:ring-2 focus:ring-[var(--color-lavender)] outline-none"
            />

            <div className="relative">
              <input
                name="contrasena"
                type={showPass ? "text" : "password"}
                placeholder="Contraseña"
                value={form.contrasena}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border rounded-lg pr-10 focus:border-[var(--color-turquoise)] focus:ring-2 focus:ring-[var(--color-lavender)] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[var(--color-turquoise)]"
              >
                <Icon name={showPass ? "eyeOff" : "eye"} size={20} />
              </button>
            </div>

            <div className="relative">
              <input
                name="confirmar"
                type={showConfirm ? "text" : "password"}
                placeholder="Confirmar contraseña"
                value={form.confirmar}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border rounded-lg pr-10 focus:border-[var(--color-turquoise)] focus:ring-2 focus:ring-[var(--color-lavender)] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[var(--color-turquoise)]"
              >
                <Icon name={showConfirm ? "eyeOff" : "eye"} size={20} />
              </button>
            </div>

            <div id="recaptcha-register"></div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg font-semibold text-white transition ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-[var(--color-coral)] hover:bg-[#ff5722]"
              }`}
            >
              {loading ? "Creando cuenta..." : "Crear cuenta"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4">
            ¿Ya tienes una cuenta?{" "}
            <Link
              to="/login"
              className="text-[var(--color-turquoise)] hover:underline"
            >
              Inicia sesión
            </Link>
          </p>

          <p className="text-xs text-center text-gray-400 mt-4">
            Este sitio está protegido por reCAPTCHA y se aplican las{" "}
            <a
              href="https://policies.google.com/privacy"
              className="text-[var(--color-turquoise)] hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              Políticas de Privacidad
            </a>{" "}
            y los{" "}
            <a
              href="https://policies.google.com/terms"
              className="text-[var(--color-turquoise)] hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              Términos del Servicio
            </a>{" "}
            de Google.
          </p>
        </div>
      </main>
    </>
  );
}
