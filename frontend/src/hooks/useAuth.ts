import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { AUTH_CONFIG } from "@/utils/constants";
import { Usuario } from "@/types";
import { getUser } from "@/services/userService";

interface UserToken {
  sub: string;
  rol?: string; // claim correcto
  exp: number;
}

function mapRole(rol?: string): "ADMIN" | "CLIENTE" {
  if (!rol) return "CLIENTE";
  return rol.toUpperCase() === "ADMIN" ? "ADMIN" : "CLIENTE";
}

export function useAuth() {
  const [user, setUser] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function syncAuth() {
      const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
      const userStr = localStorage.getItem(AUTH_CONFIG.USER_KEY);

      if (token) {
        try {
          const decoded = jwtDecode<UserToken>(token);

          if (decoded.exp * 1000 > Date.now()) {
            const cached = userStr ? JSON.parse(userStr) : null;
            const idUsuario = cached?.id ?? Number(decoded.sub);

            try {
              const userData = await getUser(idUsuario);

              const normalizedUser: Usuario = {
                ...userData,
                role: mapRole((userData as any).rol ?? (userData as any).role ?? decoded.rol),
              };

              setUser(normalizedUser);
              localStorage.setItem(AUTH_CONFIG.USER_KEY, JSON.stringify(normalizedUser));
            } catch {
              const u = userStr ? JSON.parse(userStr) : null;

              const fallbackUser: Usuario = {
                id: idUsuario,
                nombre: u?.nombre ?? "",
                email: u?.email ?? decoded.sub,
                role: mapRole(decoded.rol),
                activo: u?.activo ?? true,
                idRol: u?.idRol,
                rolNombre: u?.rolNombre,
                fechaCreacion: u?.fechaCreacion,
              };

              setUser(fallbackUser);
              localStorage.setItem(AUTH_CONFIG.USER_KEY, JSON.stringify(fallbackUser));
            }

            setLoading(false);
            return;
          }
        } catch {
          // token inválido
        }
      }

      if (userStr) {
        try {
          const u = JSON.parse(userStr);
          const normalizedUser: Usuario = { ...u, role: mapRole((u as any).rol ?? u.role) };
          setUser(normalizedUser);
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

  return { user, setUser, loading, logout };
}
