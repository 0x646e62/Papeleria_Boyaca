// src/types.ts

export interface Categoria {
  id: number;                // idCategoria en backend
  nombre: string;
  descripcion?: string;
  imagen?: string;            // imagenUrl solo frontend
  activo?: boolean;
}

export interface Producto {
  id: number;                 // idProducto en backend
  nombre: string;
  descripcion?: string;
  precio: number;
  stock?: number;
  imagen?: string;            // imagenUrl en backend
  activo?: boolean;
  idCategoria?: number;
  fechaCreacion?: string | null;
}

export interface CartItem {
  producto: Producto;
  cantidad: number;
}

