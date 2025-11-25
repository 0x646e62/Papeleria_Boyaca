import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { AUTH_CONFIG } from "@/utils/constants";

interface UserToken {
  sub: string;
  role?: string | number;
  exp: number;
}

function mapRole(role: string | number | undefined): "ADMIN" | "CLIENTE" {
  if (!role) return "CLIENTE";
  const normalized = String(role).toUpperCase();
  if (normalized === "1" || normalized.includes("ADMIN")) return "ADMIN";
  return "CLIENTE";
}

export function useAuth() {
  const [user, setUser] = useState<{ sub: string; role: "ADMIN" | "CLIENTE" } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const tokenKey = AUTH_CONFIG.TOKEN_KEY; // clave donde authService guarda el token
    const userKey = AUTH_CONFIG.USER_KEY;   // clave donde authService guarda el usuario
    const token = localStorage.getItem(tokenKey);

    // Si no hay token, intenta leer usuario directo (mock/real)
    if (!token) {
      const storedUser = localStorage.getItem(userKey);
      if (storedUser) {
        try {
          const u = JSON.parse(storedUser);
          setUser({ sub: u.email ?? u.id ?? "", role: mapRole(u.role) });
        } catch {
          localStorage.removeItem(userKey);
          setUser(null);
        }
      }
      setLoading(false);
      return;
    }

    try {
      const decoded = jwtDecode<UserToken>(token);

      // Validar expiración
      if (decoded.exp * 1000 > Date.now()) {
        setUser({
          sub: decoded.sub,
          role: mapRole(decoded.role),
        });
      } else {
        localStorage.removeItem(tokenKey);
        localStorage.removeItem(userKey);
      }
    } catch {
      // Fallback: si el token no decodifica, usar el usuario guardado
      const storedUser = localStorage.getItem(userKey);
      if (storedUser) {
        try {
          const u = JSON.parse(storedUser);
          setUser({ sub: u.email ?? u.id ?? "", role: mapRole(u.role) });
        } catch {
          localStorage.removeItem(userKey);
          setUser(null);
        }
      } else {
        localStorage.removeItem(tokenKey);
      }
    }

    setLoading(false);
  }, []);

  const logout = () => {
    localStorage.removeItem(AUTH_CONFIG.TOKEN_KEY);
    localStorage.removeItem(AUTH_CONFIG.USER_KEY);
    localStorage.removeItem(AUTH_CONFIG.TOKEN_EXPIRY_KEY);
    setUser(null);
    window.location.href = "/login";
  };

  return { user, loading, logout };
}
