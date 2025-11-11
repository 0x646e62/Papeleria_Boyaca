import { Outlet, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Icon } from "../ui/icons";

export function DashboardLayout() {
  const user = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-lightgray)]">
      {/* Header */}
      <header className="flex items-center justify-between bg-white shadow px-6 py-3">
        <Link to="/admin" className="text-2xl font-bold text-[var(--color-turquoise)]">
          Panel Administrativo
        </Link>

        {user && (
          <div className="flex items-center gap-3 text-sm text-gray-700">
            <Icon name="user" />
            <span>{user.sub}</span>
            <span
              className={`px-2 py-1 text-white rounded-lg text-xs ${
                user.role === "ADMIN"
                  ? "bg-[var(--color-turquoise)]"
                  : "bg-[var(--color-lavender)]"
              }`}
            >
              {user.role}
            </span>
            <button
              onClick={() => {
                localStorage.removeItem("token");
                window.location.href = "/";
              }}
              className="text-[var(--color-coral)] hover:underline ml-2"
            >
              Cerrar sesión
            </button>
          </div>
        )}
      </header>

      {/* Contenido del panel */}
      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}
