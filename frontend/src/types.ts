// src/types.ts
// Usuarios
export interface Usuario {
  id: number;
  nombre: string;              // obligatorio
  email: string;
  activo: boolean;
  idRol?: number | string;
  rolNombre?: string | null;
  fechaCreacion?: string | null;
  role: "ADMIN" | "CLIENTE";
}

// Categorías
export interface Categoria {
  id: number;                    
  nombre: string;
  descripcion?: string;
  activo?: boolean;
  imagen?: string;                // solo frontend
}

// Productos
export interface Producto {
  id: number;
  nombre: string;
  descripcion?: string;
  precio: number;
  stock?: number;
  imagenUrl: string;              // igual que backend
  activo?: boolean;
  idCategoria: number;
  fechaCreacion?: string | null;
}

// Carrito
export interface CartItem {
  producto: Producto;
  cantidad: number;
}

// Detalles de pedido (plano)
export interface DetallePedido {
  idDetalle?: number;             // opcional, lo genera el backend
  idProducto: number;
  cantidad: number;
  subtotal: number;               // cantidad * precio del producto
}

// Detalles enriquecidos (con nombre y precio unitario)
export interface DetallePedidoEnriquecido extends DetallePedido {
  productoNombre: string;
  precioUnitario: number;
}

export type EstadoPedido =
  | "PENDIENTE"
  | "PROCESANDO"
  | "ENVIADO"
  | "ENTREGADO"
  | "CANCELADO";

export interface Pedido {
  id: number;                     // id_pedido
  idUsuario: number;              // id_usuario
  estado: EstadoPedido;           // 👈 ahora usa el tipo fuerte
  activo: boolean;
  total: number;
  fechaCreacion: string;
  detalles: DetallePedido[];
}

export interface PedidoEnriquecido extends Pedido {
  usuarioNombre: string;          // viene del join con usuarios
  detalles: DetallePedidoEnriquecido[];
}


// Direcciones de envío
export interface DireccionEnvio {
  id: number;          // id_direccion
  usuarioId: number;   // id_usuario
  direccion: string;
  ciudad: string;
  pais: string;
  codigoPostal: string;
  activo: boolean;
}

