// src/layouts/PerfilLayout.tsx
import { NavLink, Outlet } from "react-router-dom";

export default function PerfilLayout() {
  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-100 p-6 space-y-4">
        <h2 className="text-xl font-bold text-turquoise mb-4">Mi Perfil</h2>
        <nav className="space-y-2">
          <NavLink
            to="/perfil/pedidos"
            className={({ isActive }) =>
              `block px-3 py-2 rounded hover:bg-gray-200 ${
                isActive ? "bg-turquoise text-white" : ""
              }`
            }
          >
            📦 Mis Pedidos
          </NavLink>
          <NavLink
            to="/perfil/direcciones"
            className={({ isActive }) =>
              `block px-3 py-2 rounded hover:bg-gray-200 ${
                isActive ? "bg-turquoise text-white" : ""
              }`
            }
          >
            🏠 Mis Direcciones
          </NavLink>
          <NavLink
            to="/perfil/datos"
            className={({ isActive }) =>
              `block px-3 py-2 rounded hover:bg-gray-200 ${
                isActive ? "bg-turquoise text-white" : ""
              }`
            }
          >
            👤 Datos Personales
          </NavLink>
        </nav>
      </aside>

      {/* Contenido dinámico */}
      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}
