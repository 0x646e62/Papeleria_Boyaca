import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export function ProtectedRoute({
  role,
  children,
}: {
  role?: "ADMIN" | "CLIENTE";
  children: React.ReactNode;
}) {
  const user = useAuth();

  // ❌ No autenticado
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 🚫 Rol incorrecto
  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }

  // ✅ Acceso permitido
  return <>{children}</>;
}
