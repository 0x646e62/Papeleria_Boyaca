// src/services/publicCategoryService.ts
import { API_CONFIG, ENDPOINTS } from "@/utils/constants";
import { Categoria } from "@/types";

const API_URL = `${API_CONFIG.GATEWAY_URL}${ENDPOINTS.CATEGORIAS}`;

function normalizeCategory(c: any): Categoria {
  return {
    id: c.idCategoria ?? c.id,
    nombre: c.nombre,
    descripcion: c.descripcion ?? "",
    imagen: c.imagenUrl ?? "https://via.placeholder.com/400",
    activo: c.activo ?? true,
  };
}

// 🔹 Listar todas las categorías
export async function getPublicCategories(): Promise<Categoria[]> {
  const res = await fetch(API_URL, { headers: { "Content-Type": "application/json" } });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeCategory) : [];
}

// 🔹 Obtener categoría por ID
export async function getPublicCategory(id: number): Promise<Categoria> {
  const res = await fetch(`${API_URL}/${id}`, { headers: { "Content-Type": "application/json" } });
  if (!res.ok) throw new Error(await res.text());
  return normalizeCategory(await res.json());
}

// 🔹 Listar categorías activas
export async function getActiveCategories(): Promise<Categoria[]> {
  const res = await fetch(`${API_URL}/activas`, { headers: { "Content-Type": "application/json" } });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeCategory) : [];
}
