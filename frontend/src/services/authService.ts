// ========================================
// Auth Service - Papelería Boyacá
// ========================================

import { apiClient } from './apiClient';
import { LoginCredentials, AuthResponse, User } from '../types';
import { AUTH_CONFIG, ENDPOINTS } from '../utils/constants';

/**
 * Servicio de autenticación
 */
export const authService = {
  /**
   * Inicia sesión con email y contraseña
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    // Backend devuelve: { token, rol, email }
    const backendResponse = await apiClient.post<{
      token: string;
      rol: string;
      email: string;
    }>(ENDPOINTS.LOGIN, credentials);

    // Adaptar al formato esperado por el frontend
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

    // Guardar token y usuario en localStorage
    this.saveAuth(adaptedResponse);

    return adaptedResponse;
  },

  /**
   * Registra un nuevo usuario
   */
  async register(data: { email: string; password: string; nombre: string }): Promise<AuthResponse> {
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
