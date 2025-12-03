import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { AUTH_CONFIG } from "@/utils/constants";

interface UserToken {
  sub: string;
  role?: string | number;
  exp: number;
}

/**
 * Normaliza roles de token/localStorage a "ADMIN" / "CLIENTE"
 */
function mapRole(role?: string | number): "ADMIN" | "CLIENTE" {
  if (!role) return "CLIENTE";
  const normalized = String(role).toUpperCase();
  return normalized === "ADMIN" ? "ADMIN" : "CLIENTE";
}

export function useAuth() {
  const [user, setUser] = useState<{ id: number; email: string; role: "ADMIN" | "CLIENTE" } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    function syncAuth() {
      const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
      const userStr = localStorage.getItem(AUTH_CONFIG.USER_KEY);

      if (token) {
        try {
          const decoded = jwtDecode<UserToken>(token);
          if (decoded.exp * 1000 > Date.now()) {
            // leer datos guardados en localStorage
            const u = userStr ? JSON.parse(userStr) : null;
            const roleValue = decoded.role ?? (u ? u.role : undefined);
            setUser({
              id: u?.id ?? Number(decoded.sub), // 👈 usa idUsuario si está en localStorage
              email: u?.email ?? decoded.sub,
              role: mapRole(roleValue),
            });
            setLoading(false);
            return;
          }
        } catch {
          // fallback abajo
        }
      }

      if (userStr) {
        try {
          const u = JSON.parse(userStr);
          setUser({
            id: u.id, // 👈 aquí ya tienes idUsuario
            email: u.email,
            role: mapRole(u.role),
          });
        } catch {
          setUser(null);
        }
      } else {
        setUser(null);
      }

      setLoading(false);
    }

    syncAuth();
    window.addEventListener("auth-changed", syncAuth);
    return () => window.removeEventListener("auth-changed", syncAuth);
  }, []);

  const logout = () => {
    localStorage.removeItem(AUTH_CONFIG.TOKEN_KEY);
    localStorage.removeItem(AUTH_CONFIG.USER_KEY);
    localStorage.removeItem(AUTH_CONFIG.TOKEN_EXPIRY_KEY);

    setUser(null);
    setLoading(false);

    window.dispatchEvent(new Event("auth-changed"));
    window.location.href = "/login";
  };

  return { user, loading, logout };
}
