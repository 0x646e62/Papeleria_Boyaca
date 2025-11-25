// src/services/categoryService.ts
import { API_CONFIG, AUTH_CONFIG, ENDPOINTS } from "@/utils/constants";
import { Categoria } from "@/types";

const useMock = import.meta.env.VITE_USE_MOCK === "true"; // 🔹 Detectar modo mock
const BASE_URL = useMock ? "http://localhost:3001" : API_CONFIG.GATEWAY_URL;
const API_URL = useMock ? `${BASE_URL}/categorias` : `${API_CONFIG.GATEWAY_URL}${ENDPOINTS.CATEGORIAS}`;

function getHeaders() {
  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  return {
    "Content-Type": "application/json",
    ...(token && !useMock ? { Authorization: `Bearer ${token}` } : {}), 
    // 🔹 En mock no necesitas Authorization
  };
}

function normalizeCategory(c: any): Categoria {
  return {
    id: c.idCategoria ?? c.id,
    nombre: c.nombre,
    descripcion: c.descripcion ?? "",
    imagen: c.imagenUrl ?? "https://via.placeholder.com/400",
    activo: c.activo ?? true,
  };
}

// 🔹 Listar todas
export async function getCategories(): Promise<Categoria[]> {
  const res = await fetch(API_URL, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeCategory) : [];
}

// 🔹 Listar activas
export async function getActiveCategories(): Promise<Categoria[]> {
  if (useMock) {
    // 🔹 En mock no existe /activas, filtramos manualmente
    const all = await getCategories();
    return all.filter((c) => c.activo);
  }
  const res = await fetch(`${API_URL}/activas`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeCategory) : [];
}

// 🔹 Obtener por ID
export async function getCategory(id: number): Promise<Categoria> {
  const res = await fetch(`${API_URL}/${id}`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  return normalizeCategory(await res.json());
}

// 🔹 Crear
export async function createCategory(data: { nombre: string; descripcion?: string; activo?: boolean }) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizeCategory(await res.json());
}

// 🔹 Actualizar
export async function updateCategory(id: number, data: { nombre: string; descripcion?: string; activo?: boolean }) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizeCategory(await res.json());
}

// 🔹 Eliminar
export async function deleteCategory(id: number) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return true;
}
