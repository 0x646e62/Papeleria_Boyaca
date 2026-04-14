import { ReactNode } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Header } from "../components/Header/Header";
import { Icon } from "../ui/icons";

interface AdminLayoutProps {
  children?: ReactNode;
}

const adminLinks = [
  { label: "Dashboard", path: "/admin", icon: "dashboard" },
  { label: "Usuarios", path: "/admin/usuarios", icon: "user" },
  { label: "Roles", path: "/admin/roles", icon: "lock" },
  { label: "Categorías", path: "/admin/categorias", icon: "categories" },
  { label: "Productos", path: "/admin/productos", icon: "products" },
  { label: "Pedidos", path: "/admin/pedidos", icon: "orders" },         // microservicio pedidos
  { label: "Direcciones de envío", path: "/admin/direccionesenvio", icon: "shipping" }, // microservicio direcciones/envíos
  { label: "Banners", path: "/admin/banners", icon: "image" },
];

export const AdminLayout = ({ children }: AdminLayoutProps) => {
  const location = useLocation();

  // Función para activar solo el link correcto
  const isActive = (path: string) => {
    if (path === "/admin") {
      // Dashboard solo activo en /admin exacto
      return location.pathname === "/admin";
    }
    // Para las demás, activo si empieza por su prefijo
    return location.pathname.startsWith(path);
  };

  // Determinar el título del header según la ruta activa (evita que sea siempre Dashboard)
  const currentSection =
    adminLinks.find((l) => isActive(l.path))?.label || "Admin";

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header público */}
      <Header />

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="hidden md:flex w-64 bg-white shadow-md flex-col">
          <div className="px-6 py-4">
            <h1 className="text-2xl font-bold text-[var(--color-coral)]">
              Panel Admin
            </h1>
          </div>

          <nav className="flex-1 px-2 space-y-1">
            {adminLinks.map(({ label, path, icon }) => {
              const active = isActive(path);
              return (
                <Link
                  key={path}
                  to={path}
                  className={`flex items-center gap-3 px-4 py-2 rounded-md font-medium text-sm transition
                    ${active
                      ? "bg-[var(--color-lavender)] text-white"
                      : "text-[var(--color-charcoal)] hover:bg-[var(--color-lightgray)]"
                    }`}
                >
                  <Icon name={icon as any} size={18} />
                  {label}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Contenido principal */}
        <main className="flex-1 flex flex-col bg-[var(--color-lightgray)]">
          {/* Header del panel admin: título */}
          <header className="flex items-center justify-between bg-white shadow px-6 py-3">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-bold text-[var(--color-turquoise)]">
                {currentSection}
              </h2>
            </div>
          </header>

          {/* Contenido dinámico */}
          <main className="flex-1 p-6 overflow-auto">
            {children || <Outlet />}
          </main>
        </main>
      </div>
    </div>
  );
};
