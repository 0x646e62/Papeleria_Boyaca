import { apiClient } from "./apiClient";
import { LoginCredentials, AuthResponse, User } from "../types/index";
import { AUTH_CONFIG, ENDPOINTS } from "../utils/constants";

/**
 * Normaliza roles de backend a "ADMIN" / "CLIENTE"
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
    const backendResponse = await apiClient.post<any>(
      ENDPOINTS.LOGIN,
      credentials,
    );
    console.log("Respuesta backend login:", backendResponse);
    console.log(
      "🔍 backendResponse completo:",
      JSON.stringify(backendResponse),
    );
    console.log("🔑 supabaseToken:", backendResponse.supabaseToken);

    // ✅ Solo necesitamos que venga el token
    if (backendResponse.token) {
      // ✅ Decodificar el JWT para sacar idUsuario, email y rol
      const payload = JSON.parse(atob(backendResponse.token.split(".")[1]));
      console.log("🔍 JWT payload:", payload);

      const adaptedResponse: AuthResponse = {
        access_token: backendResponse.token,
        token_type: "Bearer",
        expires_in: 3600,
        user: {
          id: Number(payload.idUsuario),
          email: payload.sub ?? payload.email ?? credentials.email,
          role: normalizeRole(payload.rol),
        },
      };

      this.saveAuth(adaptedResponse);
      // Guardar supabaseToken si viene del backend
      if (backendResponse.supabaseToken) {
        localStorage.setItem("supabase_token", backendResponse.supabaseToken);
      }
      return adaptedResponse;
    }

    throw new Error("Respuesta de login inválida");
  },
  async register(data: {
    email: string;
    password: string;
    nombre: string;
    recaptchaToken: string;
  }): Promise<AuthResponse | { message: string }> {
    const response = await apiClient.post<any>(ENDPOINTS.REGISTER, data);
    console.log("Respuesta backend register:", response);

    // 👉 Caso rápido: solo viene message
    if (response.message) {
      return { message: response.message };
    }

    // 👉 Caso normal: viene token y user
    const token = response.access_token ?? response.token;
    const email = response.user?.email ?? response.email;
    const rol = response.user?.rol ?? response.rol ?? response.idRol;
    const id = response.user?.id ?? response.id;

    if (!token || !email || !id) {
      throw new Error("Respuesta de registro inválida");
    }

    const adaptedResponse: AuthResponse = {
      access_token: token,
      token_type: "Bearer",
      expires_in: 3600,
      user: {
        id,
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
    localStorage.removeItem("supabase_token");
    window.dispatchEvent(new Event("auth-changed"));
  },

  saveAuth(authResponse: AuthResponse): void {
    localStorage.setItem(AUTH_CONFIG.TOKEN_KEY, authResponse.access_token);
    localStorage.setItem(
      AUTH_CONFIG.USER_KEY,
      JSON.stringify(authResponse.user),
    );

    const expiryDate = new Date();
    expiryDate.setSeconds(expiryDate.getSeconds() + authResponse.expires_in);
    localStorage.setItem(
      AUTH_CONFIG.TOKEN_EXPIRY_KEY,
      expiryDate.toISOString(),
    );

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
