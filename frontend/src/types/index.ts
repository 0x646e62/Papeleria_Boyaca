// ========================================
// Types & Interfaces - Papelería Boyacá
// ========================================

// Auth Types
export interface LoginCredentials {
  email: string;
  password: string;
  recaptchaToken: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  user: User;
  message?: string;
}

export interface User {
  id: number;
  email: string;
  idRol?: string | number; // lo que viene de BD/mock
  role: "ADMIN" | "CLIENTE"; // normalizado para la UI
}



// API Service Types
export interface ApiService {
  name: string;
  url: string;
  port: number;
  status: 'healthy' | 'unhealthy' | 'checking' | 'error';
  responseTime?: number;
  lastChecked?: Date;
}

export interface HealthResponse {
  status: string;
  components?: Record<string, unknown>;
}

// Entity Types
export interface Categoria {
  id: number;
  nombre: string;
  descripcion?: string;
  activo: boolean;
}

export interface Producto {
  id: number;
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
  categoriaId: number;
  activo: boolean;
}

export interface Pedido {
  id: number;
  usuarioId: string;
  total: number;
  estado: 'PENDIENTE' | 'PROCESANDO' | 'COMPLETADO' | 'CANCELADO';
  fechaCreacion: string;
  items?: PedidoItem[];
}

export interface PedidoItem {
  id: number;
  productoId: number;
  cantidad: number;
  precioUnitario: number;
}

export interface DireccionEnvio {
  id: number;
  usuarioId: string;
  direccion: string;
  ciudad: string;
  departamento: string;
  codigoPostal?: string;
  telefono?: string;
  esPrincipal: boolean;
}

export interface Rol {
  id: number;
  nombre: string;
  descripcion?: string;
  permisos?: string[];
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

// API Test Request
export interface ApiTestRequest {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  body?: unknown;
  requiresAuth: boolean;
}

export interface ApiTestResponse {
  status: number;
  statusText: string;
  data: unknown;
  responseTime: number;
  error?: string;
}

// Carrito
export interface CartItem {
  producto: Producto;
  cantidad: number;
}