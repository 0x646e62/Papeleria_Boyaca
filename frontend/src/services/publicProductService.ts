// src/services/publicProductService.ts
import { API_CONFIG, ENDPOINTS } from "@/utils/constants";
import { Producto } from "@/types";

const useMock = import.meta.env.VITE_USE_MOCK === "true"; // 🔹 Detectar modo mock
const BASE_URL = useMock ? "http://localhost:3001" : API_CONFIG.GATEWAY_URL;
const API_URL = useMock ? `${BASE_URL}/productos` : `${API_CONFIG.GATEWAY_URL}${ENDPOINTS.PRODUCTOS}`;

function normalizeProduct(p: any): Producto {
  return {
    id: p.idProducto ?? p.id,
    nombre: p.nombre,
    precio: Number(p.precio),
    imagen: p.imagenUrl ?? "https://via.placeholder.com/400",
    activo: p.activo ?? true,
    idCategoria: p.idCategoria,
  };
}

// 🔹 Todos los productos
export async function getProducts(): Promise<Producto[]> {
  const res = await fetch(API_URL, { headers: { "Content-Type": "application/json" } });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeProduct) : [];
}

// 🔹 Productos activos
export async function getActiveProducts(): Promise<Producto[]> {
  if (useMock) {
    // 🔹 En mock no existe /activos, filtramos manualmente
    const all = await getProducts();
    return all.filter((p) => p.activo);
  }
  const res = await fetch(`${API_URL}/activos`, { headers: { "Content-Type": "application/json" } });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeProduct) : [];
}

// 🔹 Productos por categoría
export async function getProductsByCategory(idCategoria: number): Promise<Producto[]> {
  if (useMock) {
    // 🔹 En mock no existe /categoria/:id, filtramos manualmente
    const all = await getProducts();
    return all.filter((p) => p.idCategoria === idCategoria);
  }
  const res = await fetch(`${API_URL}/categoria/${idCategoria}`, { headers: { "Content-Type": "application/json" } });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeProduct) : [];
}

// 🔹 Productos activos por categoría
export async function getActiveProductsByCategory(idCategoria: number): Promise<Producto[]> {
  if (useMock) {
    const all = await getActiveProducts();
    return all.filter((p) => p.idCategoria === idCategoria);
  }
  const res = await fetch(`${API_URL}/activos/categoria/${idCategoria}`, { headers: { "Content-Type": "application/json" } });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeProduct) : [];
}
