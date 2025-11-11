// ========================================
// API Client - Papelería Boyacá
// ========================================

import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import { API_CONFIG, AUTH_CONFIG } from '../utils/constants';

/**
 * Cliente HTTP configurado con interceptors para JWT
 */
class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_CONFIG.GATEWAY_URL,
      timeout: API_CONFIG.TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  /**
   * Configura interceptors para añadir JWT automáticamente
   */
  private setupInterceptors(): void {
    // Request interceptor: añade JWT token
    this.client.interceptors.request.use(
      (config) => {
        const token = this.getToken();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor: maneja errores globalmente
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Token expirado o inválido
          this.clearAuth();
          window.location.href = '/'; // Redirigir al login
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * Obtiene el token del localStorage
   */
  private getToken(): string | null {
    return localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  }

  /**
   * Limpia la autenticación del localStorage
   */
  private clearAuth(): void {
    localStorage.removeItem(AUTH_CONFIG.TOKEN_KEY);
    localStorage.removeItem(AUTH_CONFIG.USER_KEY);
    localStorage.removeItem(AUTH_CONFIG.TOKEN_EXPIRY_KEY);
  }

  /**
   * GET request
   */
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<T>(url, config);
    return response.data;
  }

  /**
   * POST request
   */
  async post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    return response.data;
  }

  /**
   * PUT request
   */
  async put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.put<T>(url, data, config);
    return response.data;
  }

  /**
   * DELETE request
   */
  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<T>(url, config);
    return response.data;
  }

  /**
   * Request genérico con medición de tiempo
   */
  async request<T>(config: AxiosRequestConfig): Promise<{ data: T; responseTime: number }> {
    const startTime = performance.now();
    try {
      const response = await this.client.request<T>(config);
      const endTime = performance.now();
      return {
        data: response.data,
        responseTime: Math.round(endTime - startTime),
      };
    } catch (error) {
      const endTime = performance.now();
      throw {
        error,
        responseTime: Math.round(endTime - startTime),
      };
    }
  }

  /**
   * Health check de un servicio
   */
  async healthCheck(servicePath: string, healthEndpoint: string): Promise<{
    status: string;
    responseTime: number;
  }> {
    const startTime = performance.now();
    try {
      const response = await this.client.get(`${servicePath}${healthEndpoint}`);
      const endTime = performance.now();
      return {
        status: response.data.status || 'UP',
        responseTime: Math.round(endTime - startTime),
      };
    } catch {
      const endTime = performance.now();
      return {
        status: 'DOWN',
        responseTime: Math.round(endTime - startTime),
      };
    }
  }
}

// Exportar instancia singleton
export const apiClient = new ApiClient();
