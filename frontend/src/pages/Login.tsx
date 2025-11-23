import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { Icon } from "@/ui/icons";

interface LoginForm {
  email: string;
  password: string;
}

export function Login() {
  const navigate = useNavigate();

  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<LoginForm>({ email: "", password: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);

    try {
      // 🔹 Login temporal sin captcha ni bloqueo
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("Error backend:", text);
        throw new Error(text);
      }

      const data = await res.json();
      localStorage.setItem("token", data.token);
      toast.success("🎉 Inicio de sesión exitoso (modo temporal)");

      // Limpiar formulario y navegar
      setForm({ email: "", password: "" });
      setTimeout(() => navigate("/admin/usuarios"), 1000);

    } catch (err: any) {
      console.error("Error login:", err);
      toast.error("❌ Credenciales incorrectas o error del servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toaster position="top-center" />
      <main className="flex-1 min-h-[85vh] flex items-center justify-center bg-lightgray py-4 sm:py-6">
        <div className="bg-whitepure rounded-2xl shadow-card w-full max-w-md px-8 py-6 sm:px-12 sm:py-8">
          <h2 className="text-3xl font-bold text-center text-turquoise mb-2">Iniciar Sesión</h2>
          <p className="text-center text-sm text-charcoal mb-8">Ingresa con tu correo y contraseña</p>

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

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg font-semibold text-white transition ${
                loading ? "bg-gray-400 cursor-not-allowed" : "bg-coral hover:bg-[#ff5722]"
              }`}
            >
              {loading ? "Iniciando..." : "Ingresar"}
            </button>
          </form>

          <div className="flex justify-end mb-4">
            <button
              type="button"
              onClick={() => navigate("/forgot-password")}
              className="mt-4 w-full px-3 py-2 rounded-lg bg-lavender text-white hover:bg-[#8f9bdb] font-semibold transition"
            >
              Olvidé mi contraseña
            </button>
          </div>

          <p className="mt-6 text-center text-sm text-charcoal">
            ¿No tienes cuenta?{" "}
            <Link to="/register" className="text-turquoise font-semibold hover:underline">
              Crear cuenta
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
