import { useState } from "react";
import { Link } from "react-router-dom";
import { MainLayout } from "../layouts/MainLayout";
import toast, { Toaster } from "react-hot-toast";
import { supabase } from "../supabaseClient";
import { useInvisibleRecaptcha } from "../hooks/useInvisibleRecaptcha";
import { Icon } from "../ui/icons";

export function ForgotPassword() {
  const { execute } = useInvisibleRecaptcha({
    action: "forgot_password",
    containerId: "recaptcha-forgot",
  });

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("📧 Ingresa un correo válido.");
      return;
    }

    setLoading(true);

    // 🧠 Ejecutar captcha invisible antes de llamar a Supabase
    const token = await execute();
    if (!token) {
      toast.error("🤖 Error al validar el captcha. Intenta nuevamente.");
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;

      toast.success("📩 Revisa tu correo para restablecer tu contraseña.");
      setEmail("");
    } catch (err) {
      console.error(err);
      toast.error("❌ No se pudo enviar el correo. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <Toaster position="top-center" />
      <main className="min-h-screen flex items-center justify-center bg-[var(--color-lightgray)] py-16">
        <div className="bg-white shadow-lg rounded-2xl w-full max-w-lg px-10 py-12">
          <h2 className="text-3xl font-bold text-center text-[var(--color-charcoal)] mb-2">
            Recuperar Contraseña
          </h2>
          <p className="text-center text-sm text-gray-500 mb-8">
            Ingresa el correo con el que te registraste <br />
            y te enviaremos un enlace para restablecerla.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Correo electrónico"
                required
                className="w-full px-4 py-3 border rounded-lg focus:border-[var(--color-turquoise)] focus:ring-2 focus:ring-[var(--color-lavender)] outline-none"
              />
              <Icon
                name="mail"
                size={18}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>

            {/* 🧩 Contenedor del captcha invisible */}
            <div id="recaptcha-forgot"></div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg font-semibold text-white transition ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-[var(--color-coral)] hover:bg-[#ff5722]"
              }`}
            >
              {loading ? "Enviando..." : "Enviar enlace de recuperación"}
            </button>
          </form>

          <p className="text-center text-sm mt-6">
            <Link
              to="/login"
              className="text-[var(--color-turquoise)] hover:underline"
            >
              ← Volver a iniciar sesión
            </Link>
          </p>
        </div>
      </main>
    </MainLayout>
  );
}
