// ========================================
// Constants - Papelería Boyacá
// ========================================

// API Configuration
console.log('VITE_API_GATEWAY_URL:', import.meta.env.VITE_API_GATEWAY_URL);
export const API_CONFIG = {
  GATEWAY_URL: import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:8080/api',
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
} as const;

// Microservices Configuration
export const MICROSERVICES = {
  CATEGORIAS: {
    name: 'Categorías',
    path: '/categorias',
    port: 8081,
    healthEndpoint: '/actuator/health',
  },
  PRODUCTOS: {
    name: 'Productos',
    path: '/productos',
    port: 8082,
    healthEndpoint: '/actuator/health',
  },
  PEDIDOS: {
    name: 'Pedidos',
    path: '/pedidos',
    port: 8083,
    healthEndpoint: '/actuator/health',
  },
  DIRECCIONES_ENVIO: {
    name: 'Direcciones de Envío',
    path: '/direccionesenvio',
    port: 8084,
    healthEndpoint: '/actuator/health',
  },
  AUTENTICACION: {
    name: 'Autenticación',
    path: '/auth',
    port: 8085,
    healthEndpoint: '/actuator/health',
  },
  USUARIOS: {
    name: 'Usuarios',
    path: '/usuarios',
    port: 8086,
    healthEndpoint: '/actuator/health',
  },
  ROLES: {
    name: 'Roles',
    path: '/roles',
    port: 8087,
    healthEndpoint: '/actuator/health',
  },
} as const;

// Auth Constants
export const AUTH_CONFIG = {
  TOKEN_KEY: 'papeleria_token',
  USER_KEY: 'papeleria_user',
  TOKEN_EXPIRY_KEY: 'papeleria_token_expiry',
} as const;

// API Endpoints
export const ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  REFRESH: '/auth/refresh',

  // Categorias
  CATEGORIAS: '/categorias',

  // Productos
  PRODUCTOS: '/productos',

  // Pedidos
  PEDIDOS: '/pedidos',

  // Direcciones
  DIRECCIONES: '/direcciones-envio',

  // Usuarios
  USUARIOS: '/usuarios',

  // Roles
  ROLES: '/roles',
} as const;

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

// Response Time Thresholds (ms)
export const RESPONSE_TIME_THRESHOLDS = {
  EXCELLENT: 100,
  GOOD: 300,
  FAIR: 500,
  POOR: 1000,
} as const;
