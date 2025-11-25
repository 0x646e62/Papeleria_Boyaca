// src/types.ts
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
  id: number;                    // idProducto en backend
  nombre: string;
  descripcion?: string;
  precio: number;
  stock?: number;
  imagen?: string;            // campo real en backend
  activo?: boolean;
  idCategoria: number;           // relación con categoría
  fechaCreacion?: string | null;
}

// Carrito
export interface CartItem {
  producto: Producto;
  cantidad: number;
}

// Detalles de pedido
export interface DetallePedido {
  idDetalle: number;
  idProducto: number;
  cantidad: number;
  subtotal: number;
}

// Pedidos
export interface Pedido {
  idPedido: number;
  usuarioId: number;
  estado: "PENDIENTE" | "COMPLETADO" | "CANCELADO";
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
