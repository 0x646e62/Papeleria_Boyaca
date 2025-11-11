import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Icon } from "../ui/icons";

export function NavbarPublic() {
  const user = useAuth();

  return (
    <nav className="bg-white shadow-md px-6 py-3 flex justify-between items-center">
      <Link to="/" className="font-bold text-[var(--color-turquoise)] text-xl">
        Papelería Boyacá
      </Link>

      <div className="flex items-center gap-4">
        <Link to="/productos" className="hover:text-[var(--color-turquoise)]">
          <Icon name="shoppingCart" /> Productos
        </Link>

        {user ? (
          <>
            {user.role === "ADMIN" ? (
              <Link
                to="/admin"
                className="text-[var(--color-turquoise)] hover:underline"
              >
                Panel Admin
              </Link>
            ) : (
              <Link
                to="/perfil"
                className="text-[var(--color-turquoise)] hover:underline"
              >
                Mi cuenta
              </Link>
            )}
            <button
              onClick={() => {
                localStorage.clear();
                window.location.href = "/";
              }}
              className="text-[var(--color-coral)] hover:underline"
            >
              Cerrar sesión
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:text-[var(--color-turquoise)]">
              Iniciar sesión
            </Link>
            <Link to="/register" className="hover:text-[var(--color-coral)]">
              Registrarse
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
