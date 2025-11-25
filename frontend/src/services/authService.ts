// ========================================
// Auth Service - Papelería Boyacá
// ========================================

import { apiClient } from './apiClient';
import { LoginCredentials, AuthResponse, User } from '../types/index';
import { AUTH_CONFIG, ENDPOINTS } from '../utils/constants';

/**
 * Servicio de autenticación
 */
export const authService = {
  /**
   * Inicia sesión con email y contraseña
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const useMock = import.meta.env.VITE_USE_MOCK === "true"; // 🔹 Detectar modo mock

    if (useMock) {
      // ================================
      // MODO MOCK: usamos json-server
      // ================================
      const res = await fetch(`http://localhost:3001/usuarios?email=${credentials.email}`);
      const data = await res.json();

      if (data.length > 0 && data[0].password === credentials.password) {
        // 🔹 Crear header y payload simulados
        const header = { alg: "HS256", typ: "JWT" };
        const payload = {
          sub: data[0].email,
          role: data[0].role,
          exp: Math.floor(Date.now() / 1000) + 3600 // exp en segundos
        };

        // 🔹 Codificar en base64 y simular JWT
        const base64Header = btoa(JSON.stringify(header));
        const base64Payload = btoa(JSON.stringify(payload));
        const fakeToken = `${base64Header}.${base64Payload}.mock-signature`;

        // 🔹 Adaptar respuesta al formato esperado
        const adaptedResponse: AuthResponse = {
          access_token: fakeToken,
          token_type: "Bearer",
          expires_in: 3600,
          user: {
            id: data[0].email,
            email: data[0].email,
            role: data[0].role
          }
        };

        this.saveAuth(adaptedResponse);
        return adaptedResponse;
      } else {
        throw new Error("Credenciales inválidas (mock)");
      }
    }

    // ================================
    // MODO REAL: usamos API Gateway
    // ================================
    const backendResponse = await apiClient.post<{
      token: string;
      rol: string;
      email: string;
    }>(ENDPOINTS.LOGIN, credentials);

    const adaptedResponse: AuthResponse = {
      access_token: backendResponse.token,
      token_type: 'Bearer',
      expires_in: 3600, // 1 hora
      user: {
        id: backendResponse.email, // Usar email como ID
        email: backendResponse.email,
        role: backendResponse.rol
      }
    };

    this.saveAuth(adaptedResponse);
    return adaptedResponse;
  },

  /**
   * Registra un nuevo usuario
   */
  async register(data: { email: string; password: string; nombre: string }): Promise<AuthResponse> {
    const useMock = import.meta.env.VITE_USE_MOCK === "true"; // 🔹 Detectar modo mock

    if (useMock) {
      // ================================
      // MODO MOCK: simulamos registro en json-server
      // ================================
      const res = await fetch("http://localhost:3001/usuarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          role: "CLIENTE", // 🔹 Por defecto rol CLIENTE
          nombre: data.nombre
        })
      });

      const newUser = await res.json();

      // 🔹 Crear header y payload simulados
      const header = { alg: "HS256", typ: "JWT" };
      const payload = {
        sub: newUser.email,
        role: newUser.role,
        exp: Math.floor(Date.now() / 1000) + 3600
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
          role: newUser.role
        }
      };

      this.saveAuth(adaptedResponse);
      return adaptedResponse;
    }

    // ================================
    // MODO REAL: usamos API Gateway
    // ================================
    const response = await apiClient.post<AuthResponse>(
      ENDPOINTS.REGISTER,
      data
    );

    this.saveAuth(response);
    return response;
  },

  /**
   * Cierra sesión
   */
  logout(): void {
    localStorage.removeItem(AUTH_CONFIG.TOKEN_KEY);
    localStorage.removeItem(AUTH_CONFIG.USER_KEY);
    localStorage.removeItem(AUTH_CONFIG.TOKEN_EXPIRY_KEY);
  },

  /**
   * Guarda la información de autenticación
   */
  saveAuth(authResponse: AuthResponse): void {
    localStorage.setItem(AUTH_CONFIG.TOKEN_KEY, authResponse.access_token);
    localStorage.setItem(AUTH_CONFIG.USER_KEY, JSON.stringify(authResponse.user));
    
    // Calcular fecha de expiración
    const expiryDate = new Date();
    expiryDate.setSeconds(expiryDate.getSeconds() + authResponse.expires_in);
    localStorage.setItem(AUTH_CONFIG.TOKEN_EXPIRY_KEY, expiryDate.toISOString());
  },

  /**
   * Obtiene el token actual
   */
  getToken(): string | null {
    return localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  },

  /**
   * Obtiene el usuario actual
   */
  getCurrentUser(): User | null {
    const userStr = localStorage.getItem(AUTH_CONFIG.USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  },

  /**
   * Verifica si el usuario está autenticado
   */
  isAuthenticated(): boolean {
    const token = this.getToken();
    const expiry = localStorage.getItem(AUTH_CONFIG.TOKEN_EXPIRY_KEY);
    
    if (!token || !expiry) return false;
    
    const expiryDate = new Date(expiry);
    return expiryDate > new Date();
  },
};
