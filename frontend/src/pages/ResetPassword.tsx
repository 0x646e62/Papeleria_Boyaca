import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { Icon } from "@/ui/icons";
import { supabase } from "@/supabaseClient";

export function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validSession, setValidSession] = useState(false);

  // ✅ Supabase inyecta la sesión automáticamente desde el link del email
  useEffect(() => {
    supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" && session) {
        setValidSession(true);
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirm) {
      toast.error("Las contraseñas no coinciden");
      return;
    }

    if (password.length < 6) {
      toast.error("Mínimo 6 caracteres");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({ password });

      if (error) throw error;

      toast.success("✅ Contraseña actualizada correctamente");
      setTimeout(() => navigate("/login"), 2000);

    } catch (err: any) {
      toast.error(err.message || "Error actualizando la contraseña");
    } finally {
      setLoading(false);
    }
  };

  if (!validSession) {
    return (
      <main className="flex-1 min-h-[85vh] flex items-center justify-center bg-lightgray">
        <div className="bg-whitepure rounded-2xl shadow-card px-8 py-8 text-center">
          <p className="text-charcoal">Verificando enlace...</p>
        </div>
      </main>
    );
  }

  return (
    <>
      <Toaster position="top-center" />
      <main className="flex-1 min-h-[85vh] flex items-center justify-center bg-lightgray px-4">
        <div className="bg-whitepure rounded-2xl shadow-card w-full max-w-md px-8 py-8">

          <h2 className="text-2xl font-bold text-center text-turquoise mb-2">
            Nueva contraseña
          </h2>
          <p className="text-center text-sm text-charcoal mb-6">
            Ingresa tu nueva contraseña
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                placeholder="Nueva contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                placeholder="Confirmar contraseña"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                className="w-full px-4 py-3 border rounded-lg pr-10 focus:border-turquoise focus:ring-2 focus:ring-lavender outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg font-semibold text-white transition ${
                loading ? "bg-gray-400 cursor-not-allowed" : "bg-coral hover:bg-[#ff5722]"
              }`}
            >
              {loading ? "Guardando..." : "Cambiar contraseña"}
            </button>
          </form>
        </div>
      </main>
    </>
  );
}