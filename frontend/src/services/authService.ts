import { apiClient } from "./apiClient";
import { LoginCredentials, AuthResponse, User } from "../types/index";
import { AUTH_CONFIG, ENDPOINTS } from "../utils/constants";

/**
 * Normaliza roles de backend/mock a "ADMIN" / "CLIENTE"
 */
const normalizeRole = (rol?: string | number): "ADMIN" | "CLIENTE" => {
  if (!rol) return "CLIENTE";
  const r = String(rol).toUpperCase();
  if (r === "ADMIN" || r.includes("ADMIN")) return "ADMIN";
  if (r === "CLIENTE" || r.includes("CLIENT")) return "CLIENTE";
  return "CLIENTE"; // fallback seguro
};

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const useMock = import.meta.env.VITE_USE_MOCK === "true";

    if (useMock) {
      const res = await fetch(
        `http://localhost:3001/usuarios?email=${credentials.email}`
      );
      const data = await res.json();

      if (data.length === 0 || data[0].password !== credentials.password) {
        throw new Error("Credenciales inválidas (mock)");
      }

      const usuario = data[0];

      const header = { alg: "HS256", typ: "JWT" };
      const payload = {
        sub: usuario.email,
        role: normalizeRole(usuario.idRol ?? usuario.role),
        exp: Math.floor(Date.now() / 1000) + 3600,
      };

      const base64Header = btoa(JSON.stringify(header));
      const base64Payload = btoa(JSON.stringify(payload));
      const fakeToken = `${base64Header}.${base64Payload}.mock-signature`;

      const adaptedResponse: AuthResponse = {
        access_token: fakeToken,
        token_type: "Bearer",
        expires_in: 3600,
        user: {
          id: usuario.email,
          email: usuario.email,
          idRol: usuario.idRol,
          role: normalizeRole(usuario.idRol ?? usuario.role),
        },
      };

      this.saveAuth(adaptedResponse);
      return adaptedResponse;
    }

    // ================================
    // MODO REAL
    // ================================
    const backendResponse = await apiClient.post<any>(ENDPOINTS.LOGIN, credentials);
    console.log("Respuesta backend login:", backendResponse);

    const token = backendResponse.access_token ?? backendResponse.token;
    const email = backendResponse.user?.email ?? backendResponse.email;
    const rol = backendResponse.user?.rol ?? backendResponse.rol ?? backendResponse.idRol;

    if (!token || !email) {
      throw new Error("Respuesta de login inválida");
    }

    const adaptedResponse: AuthResponse = {
      access_token: token,
      token_type: "Bearer",
      expires_in: 3600,
      user: {
        id: email,
        email,
        idRol: rol,
        role: normalizeRole(rol),
      },
    };

    this.saveAuth(adaptedResponse);
    return adaptedResponse;
  },

  async register(data: { email: string; password: string; nombre: string }): Promise<AuthResponse> {
    const useMock = import.meta.env.VITE_USE_MOCK === "true";

    if (useMock) {
      const res = await fetch("http://localhost:3001/usuarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          idRol: "CLIENTE", // por defecto cliente
          nombre: data.nombre,
        }),
      });

      const newUser = await res.json();

      const header = { alg: "HS256", typ: "JWT" };
      const payload = {
        sub: newUser.email,
        role: normalizeRole(newUser.idRol ?? newUser.role),
        exp: Math.floor(Date.now() / 1000) + 3600,
      };

      const base64Header = btoa(JSON.stringify(header));
      const base64Payload = btoa(JSON.stringify(payload));
      const fakeToken = `${base64Header}.${base64Payload}.mock-signature`;

      const adaptedResponse: AuthResponse = {
        access_token: fakeToken,
        token_type: "Bearer",
        expires_in: 3600,
        user: {
          id: newUser.email,
          email: newUser.email,
          idRol: newUser.idRol,
          role: normalizeRole(newUser.idRol ?? newUser.role),
        },
      };

      this.saveAuth(adaptedResponse);
      return adaptedResponse;
    }

    const response = await apiClient.post<any>(ENDPOINTS.REGISTER, data);
    console.log("Respuesta backend register:", response);

    const token = response.access_token ?? response.token;
    const email = response.user?.email ?? response.email;
    const rol = response.user?.rol ?? response.rol ?? response.idRol;

    if (!token || !email) {
      throw new Error("Respuesta de registro inválida");
    }

    const adaptedResponse: AuthResponse = {
      access_token: token,
      token_type: "Bearer",
      expires_in: 3600,
      user: {
        id: email,
        email,
        idRol: rol,
        role: normalizeRole(rol),
      },
    };

    this.saveAuth(adaptedResponse);
    return adaptedResponse;
  },

  logout(): void {
    localStorage.removeItem(AUTH_CONFIG.TOKEN_KEY);
    localStorage.removeItem(AUTH_CONFIG.USER_KEY);
    localStorage.removeItem(AUTH_CONFIG.TOKEN_EXPIRY_KEY);

    // 🔹 Notificar cambio de sesión
    window.dispatchEvent(new Event("auth-changed"));
  },

  saveAuth(authResponse: AuthResponse): void {
    localStorage.setItem(AUTH_CONFIG.TOKEN_KEY, authResponse.access_token);
    localStorage.setItem(AUTH_CONFIG.USER_KEY, JSON.stringify(authResponse.user));

    const expiryDate = new Date();
    expiryDate.setSeconds(expiryDate.getSeconds() + authResponse.expires_in);
    localStorage.setItem(AUTH_CONFIG.TOKEN_EXPIRY_KEY, expiryDate.toISOString());

    // 🔹 Notificar cambio de sesión
    window.dispatchEvent(new Event("auth-changed"));
  },

  getToken(): string | null {
    return localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  },

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem(AUTH_CONFIG.USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated(): boolean {
    const token = this.getToken();
    const expiry = localStorage.getItem(AUTH_CONFIG.TOKEN_EXPIRY_KEY);
    if (!token || !expiry) return false;
    const expiryDate = new Date(expiry);
    return expiryDate > new Date();
  },
};
