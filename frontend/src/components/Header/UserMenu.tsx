import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Icon } from "@/ui/icons";

interface UserMenuProps {
  className?: string;
}

export function UserMenu({ className = "" }: UserMenuProps) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const visibleName = user?.email || "Mi Cuenta";
  const role = user?.role;

  // 🔹 Inicial del usuario (si está logueado)
  const initial = user?.email ? user.email.charAt(0).toUpperCase() : null;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={menuRef} className="relative">
      {/* Botón estilo header */}
      <button
        onClick={() => setOpen(!open)}
        className="rounded-full bg-charcoal hover:bg-charcoal/90 text-whitepure h-12 w-12 flex items-center justify-center font-bold"
      >
        {initial ? (
          <span>{initial}</span>
        ) : (
          <Icon name="user" size={20} className="text-whitepure" />
        )}
      </button>

      {/* Menú desplegable */}
      {open && (
        <div
          className={`
            absolute right-0 mt-2 w-56 z-50
            rounded-xl shadow-xl border border-gray-600
            bg-[#242424] text-white 
            divide-y divide-gray-700
            ${className}
          `}
        >
          {/* Información del usuario */}
          <div className="px-4 py-3">
            <p className="font-semibold text-sm">{visibleName}</p>
            <p className="text-xs text-gray-400">
              {role ? role.toLowerCase() : "Invitado"}
            </p>
          </div>

          {/* Opciones */}
          <div className="py-2">
            {!user && (
              <>
                <Link
                  to="/login"
                  className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-700 transition"
                >
                  <Icon name="login" size={16} />
                  Iniciar Sesión
                </Link>
                <Link
                  to="/register"
                  className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-700 transition"
                >
                  <Icon name="user" size={16} />
                  Crear Cuenta
                </Link>
              </>
            )}

            {user && (
              <>
                <Link
                  to="/perfil"
                  className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-700 transition"
                >
                  <Icon name="edit" size={16} />
                  Mi Perfil
                </Link>

                {role === "ADMIN" && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-700 transition"
                  >
                    <Icon name="dashboard" size={16} />
                    Panel Administrativo
                  </Link>
                )}
              </>
            )}
          </div>

          {user && (
            <div className="py-2">
              <button
                onClick={logout}
                className="flex items-center w-full gap-3 px-4 py-2 text-sm 
                           hover:bg-red-600/20 text-red-400 transition"
              >
                <Icon name="logout" size={16} className="text-red-400" />
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
