import { ReactNode, useState } from "react";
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
  { label: "Pedidos", path: "/admin/pedidos", icon: "orders" },
  { label: "Direcciones de envío", path: "/admin/direccionesenvio", icon: "shipping" },
  { label: "Banners", path: "/admin/banners", icon: "image" },
];

export const AdminLayout = ({ children }: AdminLayoutProps) => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (path: string) =>
    path === "/admin"
      ? location.pathname === "/admin"
      : location.pathname.startsWith(path);

  const currentSection =
    adminLinks.find((l) => isActive(l.path))?.label || "Admin";

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <>
      <div className="px-6 py-4 ">
        <h1 className="text-2xl pt-2 font-bold text-[var(--color-coral)]">
          Panel Admin
        </h1>
      </div>
      <nav className="flex-1 px-2 py-2 space-y-1">
        {adminLinks.map(({ label, path, icon }) => {
          const active = isActive(path);
          return (
            <Link
              key={path}
              to={path}
              onClick={onNavigate}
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
    </>
  );

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header />

      <div className="flex flex-1 overflow-hidden">

        {/* ── Sidebar desktop — fijo ── */}
        <aside className="hidden md:flex flex-col w-64 bg-white shadow-md shrink-0 fixed left-0 top-16 h-[calc(100vh-4rem)] overflow-y-auto z-20">
          <NavLinks />
        </aside>

        {/* ── Overlay móvil ── */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-40 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* ── Drawer móvil ── */}
        <aside
          className={`fixed top-0 left-0 h-full w-64 bg-white shadow-xl z-50 flex flex-col transition-transform duration-300 md:hidden
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <h1 className="text-xl font-bold text-[var(--color-coral)]">Panel Admin</h1>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1 rounded hover:bg-gray-100 transition"
            >
              <Icon name="close" size={20} className="text-gray-500" />
            </button>
          </div>
          <nav className="flex-1 px-2 py-2 space-y-1 overflow-y-auto">
            {adminLinks.map(({ label, path, icon }) => {
              const active = isActive(path);
              return (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setSidebarOpen(false)}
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

        {/* ── Contenido principal — scroll acá ── */}
        <main className="flex-1 flex flex-col bg-[var(--color-lightgray)] min-w-0 md:ml-64 overflow-y-auto">

          {/* Header sticky — funciona porque el scroll es del main */}
          <header className="flex items-center gap-4 bg-white shadow px-4 py-3 sticky top-0 z-10">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition"
            >
              <Icon name="menu" size={22} className="text-[var(--color-charcoal)]" />
            </button>
            <h2 className="text-xl font-bold text-[var(--color-turquoise)]">
              {currentSection}
            </h2>
          </header>

          {/* Contenido dinámico */}
          <div className="flex-1 p-6">
            {children || <Outlet />}
          </div>

        </main>
      </div>
    </div>
  );
};