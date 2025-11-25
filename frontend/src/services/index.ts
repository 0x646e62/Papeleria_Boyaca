// ========================================
// Services - Papelería Boyacá
// ========================================

import { apiClient } from './apiClient';
import { MICROSERVICES } from '../utils/constants';
import { ApiService, HealthResponse } from '../types/index';

/**
 * Servicio para monitoreo de microservicios
 */
export const monitorService = {
  /**
   * Obtiene el estado de todos los microservicios
   */
  async getAllServicesStatus(): Promise<ApiService[]> {
    const serviceEntries = Object.entries(MICROSERVICES);
    
    const services = serviceEntries.map(([_key, config]) => ({
      name: config.name,
      url: `${config.path}${config.healthEndpoint}`,
      port: config.port,
      status: 'checking' as const,
    }));

    const results = await Promise.allSettled(
      serviceEntries.map(async ([_key, config]) => {
        const service = services.find(s => s.port === config.port)!;
        
        try {
          const result = await apiClient.healthCheck(
            config.path,
            config.healthEndpoint
          );
          
          return {
            ...service,
            status: result.status === 'UP' ? ('healthy' as const) : ('unhealthy' as const),
            responseTime: result.responseTime,
            lastChecked: new Date(),
          };
        } catch {
          return {
            ...service,
            status: 'error' as const,
            lastChecked: new Date(),
          };
        }
      })
    );

    return results.map((result, index) =>
      result.status === 'fulfilled' ? result.value : { ...services[index], status: 'error' as const }
    );
  },

  /**
   * Verifica el estado de un servicio específico
   */
  async checkServiceHealth(servicePath: string, healthEndpoint: string): Promise<{
    status: 'healthy' | 'unhealthy';
    responseTime: number;
    data?: HealthResponse;
  }> {
    try {
      const result = await apiClient.healthCheck(servicePath, healthEndpoint);
      return {
        status: result.status === 'UP' ? 'healthy' : 'unhealthy',
        responseTime: result.responseTime,
      };
    } catch {
      return {
        status: 'unhealthy',
        responseTime: 0,
      };
    }
  },
};

/**
 * Servicio genérico para operaciones CRUD
 */
export const crudService = {
  /**
   * GET all
   */
  async getAll<T>(endpoint: string): Promise<T[]> {
    return apiClient.get<T[]>(endpoint);
  },

  /**
   * GET by ID
   */
  async getById<T>(endpoint: string, id: number | string): Promise<T> {
    return apiClient.get<T>(`${endpoint}/${id}`);
  },

  /**
   * POST create
   */
  async create<T>(endpoint: string, data: Partial<T>): Promise<T> {
    return apiClient.post<T>(endpoint, data);
  },

  /**
   * PUT update
   */
  async update<T>(endpoint: string, id: number | string, data: Partial<T>): Promise<T> {
    return apiClient.put<T>(`${endpoint}/${id}`, data);
  },

  /**
   * DELETE
   */
  async delete(endpoint: string, id: number | string): Promise<void> {
    return apiClient.delete(`${endpoint}/${id}`);
  },
};

export * from './authService';
export * from './apiClient';
export * from './roleService';
export * from './userService';
export * from './categoryService';
export * from './productService';
export * from './pedidoService';
export * from './direccionEnvioService';
export * from './publicCategoryService';
export * from './publicProductService';
