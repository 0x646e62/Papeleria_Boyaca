import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { supabase } from "../supabaseClient";
import { MainLayout } from "../layouts/MainLayout";
import { useInvisibleRecaptcha } from "../hooks/useInvisibleRecaptcha";
import { Icon } from "../ui/icons";

export function ResetPassword() {
  const navigate = useNavigate();
  const { execute } = useInvisibleRecaptcha({
    action: "reset_password",
    containerId: "recaptcha-reset",
  });

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 🔒 Validaciones previas
    if (password.trim().length < 6) {
      toast.error("🔐 La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (password !== confirm) {
      toast.error("🔐 Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);

    // 🤖 Validar con reCAPTCHA
    const token = await execute();
    if (!token) {
      toast.error("🤖 Error al validar el captcha. Intenta nuevamente.");
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      toast.success("✅ Contraseña actualizada correctamente.");
      setTimeout(() => navigate("/login"), 2500);
    } catch (err) {
      console.error(err);
      toast.error("❌ No se pudo actualizar la contraseña. Intenta más tarde.");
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
            Restablecer Contraseña
          </h2>
          <p className="text-center text-sm text-gray-500 mb-8">
            Ingresa tu nueva contraseña para continuar
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                placeholder="Nueva contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
                type={showConfirm ? "text" : "password"}
                placeholder="Confirmar contraseña"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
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

            {/* 🧩 Contenedor del reCAPTCHA */}
            <div id="recaptcha-reset"></div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg font-semibold text-white transition ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-[var(--color-coral)] hover:bg-[#ff5722]"
              }`}
            >
              {loading ? "Actualizando..." : "Actualizar contraseña"}
            </button>
          </form>
        </div>
      </main>
    </MainLayout>
  );
}
