import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";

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
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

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

    setLoading(false);
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    window.location.href = "/login";
  };

  return { user, loading, logout };
}
