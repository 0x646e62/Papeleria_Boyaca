// src/services/publicCategoryService.ts
import { API_CONFIG, ENDPOINTS } from "@/utils/constants";
import { Categoria } from "@/types";
import { categoryImages } from "@/utils/categoryImages"; // 🔹 diccionario local

const useMock = import.meta.env.VITE_USE_MOCK === "true";
const BASE_URL = useMock ? "http://localhost:3001" : API_CONFIG.GATEWAY_URL;
const API_URL = useMock
  ? `${BASE_URL}/categorias`
  : `${API_CONFIG.GATEWAY_URL}${ENDPOINTS.CATEGORIAS}`;

function normalizeCategory(c: any): Categoria {
  const id = c.idCategoria ?? c.id;
  return {
    id,
    nombre: c.nombre,
    descripcion: c.descripcion ?? "",
    activo: c.activo ?? true,
    // 🔹 Imagen tomada del diccionario local, no del backend
    imagen: categoryImages[id] ?? "/assets/categorias/default.jpg",
  };
}
function getHeaders() {
  const token = localStorage.getItem("papeleria_token"); // 👈 tu clave en AUTH_CONFIG
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}


// 🔹 Listar todas las categorías
export async function getPublicCategories(): Promise<Categoria[]> {
  const res = await fetch(API_URL, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeCategory) : [];
}

// 🔹 Obtener categoría por ID
export async function getPublicCategory(id: number): Promise<Categoria> {
  const res = await fetch(`${API_URL}/${id}`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  return normalizeCategory(await res.json());
}

// 🔹 Listar categorías activas
export async function getActiveCategories(): Promise<Categoria[]> {
  if (useMock) {
    const all = await getPublicCategories();
    return all.filter((c) => c.activo);
  }
  const res = await fetch(`${API_URL}/activas`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeCategory) : [];
}
