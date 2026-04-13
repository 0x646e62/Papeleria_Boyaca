import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import { API_CONFIG, AUTH_CONFIG } from '../utils/constants';

// ==========================================
// Límite de intentos de login
// ==========================================
const LOGIN_ATTEMPTS_KEY = 'login_attempts';
const LOGIN_LOCKOUT_KEY = 'login_lockout_until';

// Solo una declaración, con export
export const MAX_ATTEMPTS = 5;
export const LOCKOUT_MINUTES = 5;

export const loginAttempts = {
  get(): number {
    return parseInt(localStorage.getItem(LOGIN_ATTEMPTS_KEY) || '0');
  },

  increment(): number {
    const attempts = this.get() + 1;
    localStorage.setItem(LOGIN_ATTEMPTS_KEY, String(attempts));

    if (attempts >= MAX_ATTEMPTS) {
      const lockoutUntil = new Date();
      lockoutUntil.setMinutes(lockoutUntil.getMinutes() + LOCKOUT_MINUTES);
      localStorage.setItem(LOGIN_LOCKOUT_KEY, lockoutUntil.toISOString());
    }

    return attempts;
  },

  reset(): void {
    localStorage.removeItem(LOGIN_ATTEMPTS_KEY);
    localStorage.removeItem(LOGIN_LOCKOUT_KEY);
  },

  isLocked(): boolean {
    const lockoutUntil = localStorage.getItem(LOGIN_LOCKOUT_KEY);
    if (!lockoutUntil) return false;
    return new Date(lockoutUntil) > new Date();
  },

  minutesRemaining(): number {
    const lockoutUntil = localStorage.getItem(LOGIN_LOCKOUT_KEY);
    if (!lockoutUntil) return 0;
    const diff = new Date(lockoutUntil).getTime() - new Date().getTime();
    return Math.ceil(diff / 60000);
  },
};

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

  private setupInterceptors(): void {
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

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        const status = error.response?.status;
        const requestUrl = error.config?.url || '';

        // ✅ Solo redirige al home si el 401 NO es del endpoint de login
        // (token expirado en una ruta protegida)
        if (status === 401 && !requestUrl.includes('/auth/login')) {
          this.clearAuth();
          window.location.href = '/';
        }

        // ✅ Siempre propaga el error para que el catch del componente lo maneje
        return Promise.reject(error);
      }
    );
  }

  private getToken(): string | null {
    return localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  }

  private clearAuth(): void {
    localStorage.removeItem(AUTH_CONFIG.TOKEN_KEY);
    localStorage.removeItem(AUTH_CONFIG.USER_KEY);
    localStorage.removeItem(AUTH_CONFIG.TOKEN_EXPIRY_KEY);
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<T>(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    return response.data;
  }

  async put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.put<T>(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<T>(url, config);
    return response.data;
  }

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
      throw { error, responseTime: Math.round(endTime - startTime) };
    }
  }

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
      return { status: 'DOWN', responseTime: Math.round(endTime - startTime) };
    }
  }
}

export const apiClient = new ApiClient();