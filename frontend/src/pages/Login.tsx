import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom"; // 👈 añadido useNavigate
import toast, { Toaster } from "react-hot-toast";
import { useInvisibleRecaptcha } from "../hooks/useInvisibleRecaptcha";
import { Icon } from "../ui/icons";

interface LoginForm {
  email: string;
  password: string;
}

export function Login() {
  const { execute, ready } = useInvisibleRecaptcha({ containerId: "recaptcha-login" });
  const navigate = useNavigate(); // ✅ Hook para redirección

  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<LoginForm>({ email: "", password: "" });
  const [attempts, setAttempts] = useState(0);
  const [blockUntil, setBlockUntil] = useState<number | null>(null);
  const [remainingTime, setRemainingTime] = useState<number>(0);

  const MAX_ATTEMPTS = 3;
  const BLOCK_TIME_MS = 60_000; // 1 minuto

  // 🕒 Recuperar bloqueo guardado
  useEffect(() => {
    const stored = localStorage.getItem("loginBlock");
    if (stored && Date.now() < Number(stored)) {
      setBlockUntil(Number(stored));
      setLoading(true);
      toast.error("⏳ Has excedido los intentos. Espera 1 minuto o recupera tu contraseña.");
    }
  }, []);

  // 🔁 Reset de intentos si cambia el correo
  useEffect(() => {
    setAttempts(0);
    setBlockUntil(null);
    localStorage.removeItem("loginBlock");
  }, [form.email]);

  // ⏱️ Temporizador visual del bloqueo
  useEffect(() => {
    if (!blockUntil) return;
    const interval = setInterval(() => {
      const diff = Math.max(0, blockUntil - Date.now());
      setRemainingTime(Math.ceil(diff / 1000));
      if (diff <= 0) {
        clearInterval(interval);
        localStorage.removeItem("loginBlock");
        setBlockUntil(null);
        setAttempts(0);
        setLoading(false);
        toast.success("🔓 Bloqueo finalizado. Puedes intentar de nuevo.");
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [blockUntil]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!ready) {
      toast.error("⚙️ reCAPTCHA aún cargando. Espera un momento...");
      return;
    }

    if (blockUntil && Date.now() < blockUntil) {
      toast.error(`⏳ Espera ${remainingTime}s antes de volver a intentar.`);
      return;
    }

    if (attempts >= MAX_ATTEMPTS) {
      const newBlockTime = Date.now() + BLOCK_TIME_MS;
      setBlockUntil(newBlockTime);
      localStorage.setItem("loginBlock", newBlockTime.toString());
      toast.error("🚫 Límite de intentos alcanzado. Espera 1 minuto o restablece tu contraseña.");
      setLoading(true);
      return;
    }

    setLoading(true);
    const token = await execute();
    if (!token) {
      toast.error("🤖 Error al validar el captcha. Intenta nuevamente.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
          recaptchaToken: token,
        }),
      });

      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();

      // ✅ Guardar token y redirigir
      localStorage.setItem("token", data.token);
      toast.success("🎉 Inicio de sesión exitoso");

      setAttempts(0);
      setForm({ email: "", password: "" });

      // 🔁 Redirigir tras breve delay (opcional)
      setTimeout(() => {
        navigate("/admin/usuarios"); // 👈 ajusta la ruta según tu dashboard
      }, 1000);
    } catch (err: any) {
      console.error(err);
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      toast.error(`❌ Credenciales incorrectas (${nextAttempts}/${MAX_ATTEMPTS}).`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toaster position="top-center" />
      <main className="min-h-[85vh] flex items-center justify-center bg-[var(--color-lightgray)] py-4 sm:py-6">
        <div className="bg-white rounded-2xl shadow-lg w-full max-w-2xl px-8 sm:px-12 py-6 sm:py-8">
          <h2 className="text-3xl font-bold text-center text-[var(--color-charcoal)] mb-2">
            Iniciar Sesión
          </h2>
          <p className="text-center text-sm text-gray-500 mb-8">
            Ingresa con tu correo y contraseña
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <input
              name="email"
              type="email"
              placeholder="Correo electrónico"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border rounded-lg focus:border-[var(--color-turquoise)] focus:ring-2 focus:ring-[var(--color-lavender)] outline-none"
            />

            {/* Password */}
            <div className="relative">
              <input
                name="password"
                type={showPass ? "text" : "password"}
                placeholder="Contraseña"
                value={form.password}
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

            <div id="recaptcha-login"></div>

            {/* Intentos */}
            {attempts > 0 && !blockUntil && (
              <p className="text-sm text-center text-gray-500">
                Intentos fallidos: {attempts}/{MAX_ATTEMPTS}
              </p>
            )}
            {blockUntil && (
              <p className="text-sm text-center text-red-500 font-semibold">
                🚫 Bloqueado por {remainingTime}s
              </p>
            )}

            {/* Botón login */}
            <button
              type="submit"
              disabled={loading || !!blockUntil}
              className={`w-full py-3 rounded-lg font-semibold text-white transition ${
                loading || blockUntil
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-[var(--color-coral)] hover:bg-[#ff5722]"
              }`}
            >
              {loading ? "Iniciando..." : "Iniciar sesión"}
            </button>

            {/* Enlaces */}
            <div className="text-center mt-4 space-y-2">
              <Link
                to="/register"
                className="block border-2 border-[var(--color-turquoise)] text-[var(--color-turquoise)] font-semibold rounded-lg py-3 hover:bg-[var(--color-turquoise)] hover:text-white transition"
              >
                Crear cuenta
              </Link>

              <p className="text-sm">
                <Link
                  to="/forgot-password"
                  className="text-[var(--color-coral)] hover:underline font-medium"
                >
                  ¿Olvidaste tu contraseña?
                </Link>
              </p>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}
