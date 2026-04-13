import { useState } from "react";
import { Link } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { supabase } from "@/supabaseClient";


export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;

      setSent(true);
      toast.success("📧 Revisa tu correo para restablecer tu contraseña");

    } catch (err: any) {
      toast.error(err.message || "Error enviando el correo");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toaster position="top-center" />
      <main className="flex-1 min-h-[85vh] flex items-center justify-center bg-lightgray px-4">
        <div className="bg-whitepure rounded-2xl shadow-card w-full max-w-md px-8 py-8">

          <h2 className="text-2xl font-bold text-center text-turquoise mb-2">
            ¿Olvidaste tu contraseña?
          </h2>

          <p className="text-center text-sm text-charcoal mb-6">
            Ingresa tu correo y te enviaremos un enlace para restablecerla
          </p>

          {sent ? (
            <div className="text-center space-y-4">
              <p className="text-green-600 font-semibold">
                ✅ Correo enviado a {email}
              </p>
              <p className="text-sm text-charcoal">
                Revisa tu bandeja de entrada y sigue las instrucciones
              </p>
              <Link to="/login" className="text-turquoise font-semibold hover:underline text-sm">
                Volver al inicio de sesión
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <input
                type="email"
                placeholder="Correo electrónico"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 border rounded-lg focus:border-turquoise focus:ring-2 focus:ring-lavender outline-none"
              />

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3 rounded-lg font-semibold text-white transition ${
                  loading ? "bg-gray-400 cursor-not-allowed" : "bg-coral hover:bg-[#ff5722]"
                }`}
              >
                {loading ? "Enviando..." : "Enviar enlace"}
              </button>

              <p className="text-center text-sm text-charcoal">
                <Link to="/login" className="text-turquoise font-semibold hover:underline">
                  Volver al inicio de sesión
                </Link>
              </p>
            </form>
          )}
        </div>
      </main>
    </>
  );
}