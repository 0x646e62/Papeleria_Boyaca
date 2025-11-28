// src/types.ts

export interface User {
  id: number;              // 👈 tu backend lo manda como "id"
  nombre?: string;
  email: string;
  activo?: boolean;
  idRol: number | string;
  rolNombre?: string;
  fechaCreacion?: string;
  role: "ADMIN" | "CLIENTE"; // 👈 este lo calculamos con normalizeRole
}


// Categorías
export interface Categoria {
  id: number;                    // idCategoria en backend
  nombre: string;
  descripcion?: string;
  activo?: boolean;
  imagen?: string;                // solo frontend, no backend
}

// Productos
export interface Producto {
  id: number;
  nombre: string;
  descripcion?: string;
  precio: number;
  stock?: number;
  imagenUrl: string;   // 👈 usar imagenUrl, igual que backend
  activo?: boolean;
  idCategoria: number;
  fechaCreacion?: string | null;
}


// Carrito
export interface CartItem {
  producto: Producto;
  cantidad: number;
}

// Detalles de pedido
export interface DetallePedido {
  idDetalle?: number;   // opcional, lo genera el backend
  idProducto: number;
  cantidad: number;
  subtotal: number;     // cantidad * precio del producto
}

// Pedidos
export interface Pedido {
  id: number; // 👈 unificado
  idUsuario: number;
  estado: "PENDIENTE" | "PROCESADO" | "ENVIADO" | "ENTREGADO" | "CANCELADO";
  activo: boolean;
  total: number;
  fechaCreacion: string;
  detalles: DetallePedido[];
}


// Direcciones de envío
export interface Direccion {
  id: number;
  usuarioId: number;
  calle: string;
  ciudad: string;
  departamento: string;
  codigoPostal: string;
  pais: string;
  activo: boolean;
}
