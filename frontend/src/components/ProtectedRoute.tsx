import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";


interface ProtectedRouteProps {
  requiredRole?: "ADMIN" | "CLIENTE"; // tipado más estricto
  children: ReactNode;
}

export const ProtectedRoute = ({ requiredRole, children }: ProtectedRouteProps) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // 🔹 Mientras loading es true, no bloquees el renderizado
  if (!user && !loading) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && user && user.role !== requiredRole) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};

