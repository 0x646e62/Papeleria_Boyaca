import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";

interface UserToken {
  sub: string;         // correo o identificador del usuario
  role?: string | number; // puede venir como "1", "2" o texto
  exp: number;         // expiración
}

function mapRole(role: string | number | undefined): "ADMIN" | "CLIENTE" {
  if (role === 1 || role === "1" || String(role).toUpperCase().includes("ADMIN")) return "ADMIN";
  return "CLIENTE"; // cualquier otro valor → cliente
}

export function useAuth() {
  const [user, setUser] = useState<{ sub: string; role: "ADMIN" | "CLIENTE" } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = jwtDecode<UserToken>(token);
        if (decoded.exp * 1000 > Date.now()) {
          setUser({
            sub: decoded.sub,
            role: mapRole(decoded.role),
          });
        } else {
          localStorage.removeItem("token");
        }
      } catch {
        localStorage.removeItem("token");
      }
    }
  }, []);

  return user;
}
